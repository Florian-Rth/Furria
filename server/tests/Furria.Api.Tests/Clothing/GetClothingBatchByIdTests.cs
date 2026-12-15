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
using static Furria.Api.Tests.Clothing.DesignSteps;
using static Furria.Api.Tests.Clothing.PrintSteps;

namespace Furria.Api.Tests.Clothing;

public sealed class GetClothingBatchByIdTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public GetClothingBatchByIdTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_CountLinesAndStockQuantitiesPerVariant_When_TheWardenOpensTheBatch()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var ctx = await _fixture.BuildAsync(
            builder =>
                HoodieBatchWithTwoLines(builder, now, now.AddDays(2))
                    .Clothing(clothing =>
                        clothing
                            .AddClothingBatchStockQuantity(Batch, HoodieBlackM, 2)
                            .AddClothingBatchStockQuantity(Batch, HoodieRedM, 4)
                            .AddClothingOrder("gone", Member, now.AddDays(-1))
                            .AddClothingOrderLine(
                                "gone-line",
                                "gone",
                                HoodieBlackM,
                                supply: ClothingSupply.Batch,
                                state: ClothingOrderLineState.Cancelled,
                                batchAlias: Batch
                            )
                    ),
            ct
        );

        var (response, result) = await ReadAsync(ctx, ctx.Clothing.Batches.IdOf(Batch), ct);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal((false, 2), (result.IsClosed, result.LineCount));
        Assert.Equal(
            [(ctx.Clothing.Articles.IdOf(Hoodie), "Vereinshoodie")],
            result.Articles.Select(article => (article.ClothingArticleId, article.Name))
        );
        Assert.Equal(
            [("M", "Schwarz", 2, 2, 4), ("XXL", "Schwarz", 0, 0, 0), ("M", "Rot", 0, 4, 4)],
            result.Variants.Select(variant =>
                (
                    variant.Size,
                    variant.ColourName,
                    variant.LineCount,
                    variant.StockQuantity,
                    variant.Total
                )
            )
        );
    }

    [Fact]
    public async Task Should_KeepTheOrderedCountsBesideTheReceived_When_FewerArrived()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var ctx = await _fixture.BuildAsync(
            builder =>
                HoodieBatchWithTwoLines(builder, now, now.AddDays(-1), ClothingBatchState.Ordered),
            ct
        );
        var batchId = ctx.Clothing.Batches.IdOf(Batch);
        var client = await ctx.Identity.ClientForAsync(Warden, ct);
        await client.POSTAsync<MarkClothingBatchArrived, MarkClothingBatchArrivedRequest>(
            new()
            {
                ClothingBatchId = batchId,
                Received =
                [
                    new()
                    {
                        ClothingVariantId = ctx.Clothing.Variants.IdOf(HoodieBlackM),
                        Quantity = 1,
                    },
                ],
            }
        );

        var (response, result) = await ReadAsync(ctx, batchId, ct);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(2, result.LineCount);
        Assert.Equal(
            [("M", "Schwarz", 2, 2, 1)],
            result
                .Variants.Where(variant => variant.Total > 0)
                .Select(variant =>
                    (
                        variant.Size,
                        variant.ColourName,
                        variant.LineCount,
                        variant.Total,
                        variant.ReceivedQuantity
                    )
                )
        );
    }

    [Fact]
    public async Task Should_CountOnlyTheStillOpenLinesBesideTheOrderedCount_When_ALineIsCancelledAfterOrdering()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var ctx = await _fixture.BuildAsync(
            builder => HoodieBatchWithTwoLines(builder, now, now.AddHours(-1)),
            ct
        );
        var batchId = ctx.Clothing.Batches.IdOf(Batch);
        var client = await ctx.Identity.ClientForAsync(Warden, ct);
        await client.POSTAsync<MarkClothingBatchOrdered, MarkClothingBatchOrderedRequest>(
            new() { ClothingBatchId = batchId }
        );
        await client.POSTAsync<CancelClothingOrderLine, CancelClothingOrderLineRequest>(
            new() { ClothingOrderLineId = ctx.Clothing.Lines.IdOf(NewerLine) }
        );

        var (response, result) = await ReadAsync(ctx, batchId, ct);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(
            [("M", "Schwarz", 2, 1)],
            result
                .Variants.Where(variant => variant.LineCount > 0)
                .Select(variant =>
                    (variant.Size, variant.ColourName, variant.LineCount, variant.OpenLineCount)
                )
        );
    }

    [Fact]
    public async Task Should_CountOnlyTheOpenDesignedLines_When_TheBatchHoldsPlainAndCancelledDesignedPieces()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var ctx = await _fixture.BuildAsync(
            builder =>
                WardenMemberAndShirt(builder)
                    .Clothing(clothing =>
                        clothing.AddClothingBatch(Batch, BatchTitle, now.AddDays(3), [Shirt])
                    ),
            ct
        );
        var shirt = await PersonalisableShirtAsync(ctx, ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var orderId = await OrderDesignAsync(member, shirt, NameOnTheBack(shirt), quantity: 3);
        await warden.POSTAsync<CancelClothingOrderLine, CancelClothingOrderLineRequest>(
            new()
            {
                ClothingOrderLineId = (await MyLinesAsync(member, orderId))[0].ClothingOrderLineId,
            }
        );

        var (response, result) = await ReadAsync(ctx, ctx.Clothing.Batches.IdOf(Batch), ct);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(2, result.OpenDesignedLineCount);
    }

    [Fact]
    public async Task Should_CountNoDesignedLines_When_TheBatchHoldsOnlyPlainPieces()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var ctx = await _fixture.BuildAsync(
            builder => HoodieBatchWithTwoLines(builder, now, now.AddDays(2)),
            ct
        );

        var (_, result) = await ReadAsync(ctx, ctx.Clothing.Batches.IdOf(Batch), ct);

        Assert.Equal((2, 0), (result.LineCount, result.OpenDesignedLineCount));
    }

    private static async Task<(HttpResponseMessage, GetClothingBatchByIdResponse)> ReadAsync(
        SeededContext ctx,
        int batchId,
        CancellationToken ct
    )
    {
        var client = await ctx.Identity.ClientForAsync(Warden, ct);
        var (response, result) = await client.GETAsync<
            GetClothingBatchById,
            GetClothingBatchByIdRequest,
            GetClothingBatchByIdResponse
        >(new() { ClothingBatchId = batchId });
        return (response, result);
    }
}
