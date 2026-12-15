using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingBatchSteps;
using static Furria.Api.Tests.Clothing.ClothingCast;
using static Furria.Api.Tests.Clothing.ClothingStockSteps;

namespace Furria.Api.Tests.Clothing;

public sealed class PostClothingBatchTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public PostClothingBatchTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_AbsorbTheWaitingLinesOfItsArticlesOnly_When_TheWardenOpensABatch()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var ctx = await _fixture.BuildAsync(builder => WaitingHoodiesAndPolo(builder, now), ct);
        var blackM = ctx.Clothing.Variants.IdOf(HoodieBlackM);

        var (response, opened) = await OpenAsync(
            ctx,
            [ctx.Clothing.Articles.IdOf(Hoodie)],
            now + UntilDeadline,
            [new() { ClothingVariantId = blackM, Quantity = 4 }],
            ct
        );

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var batchId = opened.ClothingBatchId;
        await ctx
            .Expected.ClothingBatch(batchId)
            .ToBe(ClothingBatchState.Open)
            .ClothingBatch(batchId)
            .ToHaveArticles(ctx.Clothing.Articles.IdOf(Hoodie))
            .ClothingBatch(batchId)
            .ToHaveStockQuantities((blackM, 4))
            .ClothingOrderLine(ctx.Clothing.Lines.IdOf(OlderLine))
            .ToBeInBatch(ClothingSupply.Batch, batchId)
            .ClothingOrderLine(ctx.Clothing.Lines.IdOf(NewerLine))
            .ToBeInBatch(ClothingSupply.Batch, batchId)
            .ClothingOrderLine(ctx.Clothing.Lines.IdOf(PoloLine))
            .ToBeInBatch(ClothingSupply.Waiting, null)
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_AClosedBatchIsStillOpen()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var ctx = await _fixture.BuildAsync(
            builder => HoodieBatchWithTwoLines(builder, now, now.AddHours(-1)),
            ct
        );

        var (response, _) = await OpenAsync(
            ctx,
            [ctx.Clothing.Articles.IdOf(Hoodie)],
            now + UntilDeadline,
            [],
            ct
        );

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnUnprocessable_When_TheDeadlineIsNow()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var ctx = await _fixture.BuildAsync(builder => WaitingHoodiesAndPolo(builder, now), ct);

        var (response, _) = await OpenAsync(ctx, [ctx.Clothing.Articles.IdOf(Hoodie)], now, [], ct);

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
        await ctx
            .Expected.ClothingOrderLine(ctx.Clothing.Lines.IdOf(OlderLine))
            .ToBeInBatch(ClothingSupply.Waiting, null)
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnUnprocessable_When_AStockQuantityNamesAVariantOutsideTheBatch()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var ctx = await _fixture.BuildAsync(builder => WaitingHoodiesAndPolo(builder, now), ct);

        var (response, _) = await OpenAsync(
            ctx,
            [ctx.Clothing.Articles.IdOf(Hoodie)],
            now + UntilDeadline,
            [new() { ClothingVariantId = ctx.Clothing.Variants.IdOf(PoloM), Quantity = 2 }],
            ct
        );

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_AnArticleIsArchived()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var ctx = await _fixture.BuildAsync(
            builder =>
                WardenAndMember(builder)
                    .Clothing(clothing =>
                        clothing.AddClothingArticle(Hoodie, "Alter Hoodie", archivedAt: now)
                    ),
            ct
        );

        var (response, _) = await OpenAsync(
            ctx,
            [ctx.Clothing.Articles.IdOf(Hoodie)],
            now + UntilDeadline,
            [],
            ct
        );

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
    }

    [Fact]
    public async Task Should_OpenExactlyOneBatch_When_TwoAreOpenedAtOnce()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var ctx = await _fixture.BuildAsync(builder => WaitingHoodiesAndPolo(builder, now), ct);

        var opened = await Task.WhenAll(
            OpenAsync(ctx, [ctx.Clothing.Articles.IdOf(Hoodie)], now + UntilDeadline, [], ct),
            OpenAsync(ctx, [ctx.Clothing.Articles.IdOf(Polo)], now + UntilDeadline, [], ct)
        );

        Assert.Equal(
            [HttpStatusCode.OK, HttpStatusCode.Conflict],
            opened.Select(result => result.Item1.StatusCode).Order()
        );
    }

    private static async Task<(HttpResponseMessage, PostClothingBatchResponse)> OpenAsync(
        SeededContext ctx,
        IReadOnlyList<int> articleIds,
        DateTimeOffset orderDeadline,
        IReadOnlyList<ClothingBatchQuantityDto> stockQuantities,
        CancellationToken ct
    )
    {
        var client = await ctx.Identity.ClientForAsync(Warden, ct);
        var result = await client.POSTAsync<
            PostClothingBatch,
            PostClothingBatchRequest,
            PostClothingBatchResponse
        >(
            new()
            {
                Title = BatchTitle,
                OrderDeadline = orderDeadline,
                ExpectedDeliveryText = "ca. Mitte Februar",
                ClothingArticleIds = articleIds,
                StockQuantities = stockQuantities,
            }
        );
        return (result.Response, result.Result);
    }
}
