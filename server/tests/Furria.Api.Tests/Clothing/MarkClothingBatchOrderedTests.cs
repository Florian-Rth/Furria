using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingBatchSteps;
using static Furria.Api.Tests.Clothing.ClothingCast;

namespace Furria.Api.Tests.Clothing;

public sealed class MarkClothingBatchOrderedTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public MarkClothingBatchOrderedTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_MarkTheBatchOrdered_When_ItsDeadlineIsExactlyNow()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var ctx = await _fixture.BuildAsync(
            builder => HoodieBatchWithTwoLines(builder, now, now),
            ct
        );
        var batchId = ctx.Clothing.Batches.IdOf(Batch);

        var response = await MarkOrderedAsync(ctx, batchId, ct);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx.Expected.ClothingBatch(batchId).ToBe(ClothingBatchState.Ordered).AssertAsync(ct);
    }

    [Fact]
    public async Task Should_CloseTheBatchNow_When_ItIsOrderedBeforeItsDeadline()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var ctx = await _fixture.BuildAsync(
            builder => HoodieBatchWithTwoLines(builder, now, now.AddDays(2)),
            ct
        );
        var batchId = ctx.Clothing.Batches.IdOf(Batch);

        var response = await MarkOrderedAsync(ctx, batchId, ct);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx
            .Expected.ClothingBatch(batchId)
            .ToBe(ClothingBatchState.Ordered)
            .ClothingBatch(batchId)
            .ToBeTitled(BatchTitle, now)
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_TheBatchIsAlreadyOrdered()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var ctx = await _fixture.BuildAsync(
            builder =>
                HoodieBatchWithTwoLines(builder, now, now.AddDays(-1), ClothingBatchState.Ordered),
            ct
        );

        var response = await MarkOrderedAsync(ctx, ctx.Clothing.Batches.IdOf(Batch), ct);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
    }

    private static async Task<HttpResponseMessage> MarkOrderedAsync(
        SeededContext ctx,
        int batchId,
        CancellationToken ct
    )
    {
        var client = await ctx.Identity.ClientForAsync(Warden, ct);
        return await client.POSTAsync<MarkClothingBatchOrdered, MarkClothingBatchOrderedRequest>(
            new() { ClothingBatchId = batchId }
        );
    }
}
