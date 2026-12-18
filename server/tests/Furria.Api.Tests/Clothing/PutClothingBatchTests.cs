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

public sealed class PutClothingBatchTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public PutClothingBatchTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_SendTheLinesOfARemovedArticleBackToTheStockFlow_When_TheWardenTakesItOut()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var deadline = now + UntilDeadline;
        var ctx = await _fixture.BuildAsync(
            builder =>
                HoodieBatchWithTwoLines(builder, now, deadline)
                    .Clothing(clothing =>
                        clothing
                            .AddClothingArticle(Polo, "Vereinspolo")
                            .AddClothingVariant(PoloM, Polo, "Weiß", "M")
                            .AddClothingReceipt(HoodieBlackM, 1)
                    ),
            ct
        );
        var batchId = ctx.Clothing.Batches.IdOf(Batch);
        var poloId = ctx.Clothing.Articles.IdOf(Polo);

        var response = await EditAsync(ctx, batchId, deadline, [poloId], [], ct);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx
            .Expected.ClothingBatch(batchId)
            .ToHaveArticles(poloId)
            .ClothingOrderLine(ctx.Clothing.Lines.IdOf(OlderLine))
            .ToBe(ClothingSupply.Stock, true, ClothingOrderLineState.Open, now)
            .ClothingOrderLine(ctx.Clothing.Lines.IdOf(NewerLine))
            .ToBeInBatch(ClothingSupply.Waiting, null)
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_AbsorbTheWaitingLinesOfAnAddedArticle_When_TheWardenAddsIt()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var deadline = now + UntilDeadline;
        var ctx = await _fixture.BuildAsync(
            builder =>
                WaitingHoodiesAndPolo(builder, now)
                    .Clothing(clothing =>
                        clothing.AddClothingBatch(Batch, BatchTitle, deadline, [Polo])
                    ),
            ct
        );
        var batchId = ctx.Clothing.Batches.IdOf(Batch);
        var blackM = ctx.Clothing.Variants.IdOf(HoodieBlackM);

        var response = await EditAsync(
            ctx,
            batchId,
            deadline.AddDays(1),
            [ctx.Clothing.Articles.IdOf(Polo), ctx.Clothing.Articles.IdOf(Hoodie)],
            [new() { ClothingVariantId = blackM, Quantity = 3 }],
            ct
        );

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx
            .Expected.ClothingBatch(batchId)
            .ToBeTitled(BatchTitle, deadline.AddDays(1))
            .ClothingBatch(batchId)
            .ToHaveStockQuantities((blackM, 3))
            .ClothingOrderLine(ctx.Clothing.Lines.IdOf(OlderLine))
            .ToBeInBatch(ClothingSupply.Batch, batchId)
            .ClothingOrderLine(ctx.Clothing.Lines.IdOf(PoloLine))
            .ToBeInBatch(ClothingSupply.Waiting, null)
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_TheDeadlineMovesAfterTheBatchClosed()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var ctx = await _fixture.BuildAsync(
            builder => HoodieBatchWithTwoLines(builder, now, now),
            ct
        );
        var batchId = ctx.Clothing.Batches.IdOf(Batch);

        var response = await EditAsync(
            ctx,
            batchId,
            now + UntilDeadline,
            [ctx.Clothing.Articles.IdOf(Hoodie)],
            [],
            ct
        );

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        await ctx.Expected.ClothingBatch(batchId).ToBeTitled(BatchTitle, now).AssertAsync(ct);
    }

    [Fact]
    public async Task Should_KeepTakingStockQuantities_When_TheBatchClosedButIsNotOrdered()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var deadline = now.AddHours(-1);
        var ctx = await _fixture.BuildAsync(
            builder => HoodieBatchWithTwoLines(builder, now, deadline),
            ct
        );
        var batchId = ctx.Clothing.Batches.IdOf(Batch);
        var redM = ctx.Clothing.Variants.IdOf(HoodieRedM);

        var response = await EditAsync(
            ctx,
            batchId,
            deadline,
            [ctx.Clothing.Articles.IdOf(Hoodie)],
            [new() { ClothingVariantId = redM, Quantity = 5 }],
            ct
        );

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx.Expected.ClothingBatch(batchId).ToHaveStockQuantities((redM, 5)).AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_TheBatchIsAlreadyOrdered()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var deadline = now.AddHours(-1);
        var ctx = await _fixture.BuildAsync(
            builder => HoodieBatchWithTwoLines(builder, now, deadline, ClothingBatchState.Ordered),
            ct
        );

        var response = await EditAsync(
            ctx,
            ctx.Clothing.Batches.IdOf(Batch),
            deadline,
            [ctx.Clothing.Articles.IdOf(Hoodie)],
            [],
            ct
        );

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
    }

    private static async Task<HttpResponseMessage> EditAsync(
        SeededContext ctx,
        int batchId,
        DateTimeOffset orderDeadline,
        IReadOnlyList<int> articleIds,
        IReadOnlyList<ClothingBatchQuantityDto> stockQuantities,
        CancellationToken ct
    )
    {
        var client = await ctx.Identity.ClientForAsync(Warden, ct);
        return await client.PUTAsync<PutClothingBatch, PutClothingBatchRequest>(
            new()
            {
                ClothingBatchId = batchId,
                Title = BatchTitle,
                OrderDeadline = orderDeadline,
                ExpectedDeliveryText = null,
                ClothingArticleIds = articleIds,
                StockQuantities = stockQuantities,
            }
        );
    }
}
