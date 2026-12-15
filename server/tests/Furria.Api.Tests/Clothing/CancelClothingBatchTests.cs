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

public sealed class CancelClothingBatchTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public CancelClothingBatchTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_SendEveryLineBackToTheStockFlow_When_TheWardenCancelsAClosedBatch()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var ctx = await _fixture.BuildAsync(
            builder =>
                HoodieBatchWithTwoLines(builder, now, now.AddHours(-1))
                    .Clothing(clothing => clothing.AddClothingReceipt(HoodieBlackM, 1)),
            ct
        );
        var batchId = ctx.Clothing.Batches.IdOf(Batch);

        var response = await CancelAsync(ctx, batchId, ct);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx
            .Expected.ClothingBatch(batchId)
            .ToBe(ClothingBatchState.Cancelled)
            .ClothingOrderLine(ctx.Clothing.Lines.IdOf(OlderLine))
            .ToBe(ClothingSupply.Stock, true, ClothingOrderLineState.Open, now)
            .ClothingOrderLine(ctx.Clothing.Lines.IdOf(NewerLine))
            .ToBeInBatch(ClothingSupply.Waiting, null)
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_TheBatchIsAlreadyOrdered()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var ctx = await _fixture.BuildAsync(
            builder =>
                HoodieBatchWithTwoLines(builder, now, now.AddHours(-1), ClothingBatchState.Ordered),
            ct
        );
        var batchId = ctx.Clothing.Batches.IdOf(Batch);

        var response = await CancelAsync(ctx, batchId, ct);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        await ctx
            .Expected.ClothingBatch(batchId)
            .ToBe(ClothingBatchState.Ordered)
            .ClothingOrderLine(ctx.Clothing.Lines.IdOf(OlderLine))
            .ToBeInBatch(ClothingSupply.Batch, batchId)
            .AssertAsync(ct);
    }

    private static async Task<HttpResponseMessage> CancelAsync(
        SeededContext ctx,
        int batchId,
        CancellationToken ct
    )
    {
        var client = await ctx.Identity.ClientForAsync(Warden, ct);
        return await client.POSTAsync<CancelClothingBatch, CancelClothingBatchRequest>(
            new() { ClothingBatchId = batchId }
        );
    }
}
