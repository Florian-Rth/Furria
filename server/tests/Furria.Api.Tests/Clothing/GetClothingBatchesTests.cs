using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingBatchSteps;
using static Furria.Api.Tests.Clothing.ClothingCast;

namespace Furria.Api.Tests.Clothing;

public sealed class GetClothingBatchesTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public GetClothingBatchesTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_ShowTheOpenBatchApartFromItsHistory_When_TheWardenOpensTheBatchTab()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var ctx = await _fixture.BuildAsync(
            builder =>
                HoodieBatchWithTwoLines(builder, now, now)
                    .Clothing(clothing =>
                        clothing.AddClothingBatch(
                            "summer",
                            "Sommerbestellung",
                            now.AddMonths(-5),
                            [Hoodie],
                            ClothingBatchState.Arrived
                        )
                    ),
            ct
        );

        var client = await ctx.Identity.ClientForAsync(Warden, ct);
        var (response, result) = await client.GETAsync<
            GetClothingBatches,
            GetClothingBatchesResponse
        >();

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(
            (ctx.Clothing.Batches.IdOf(Batch), ClothingBatchState.Open, true, 2, 1),
            (
                result.Open!.ClothingBatchId,
                result.Open.State,
                result.Open.IsClosed,
                result.Open.LineCount,
                result.Open.ArticleCount
            )
        );
        Assert.Equal(
            [(ctx.Clothing.Batches.IdOf("summer"), ClothingBatchState.Arrived, false)],
            result.History.Select(batch => (batch.ClothingBatchId, batch.State, batch.IsClosed))
        );
    }
}
