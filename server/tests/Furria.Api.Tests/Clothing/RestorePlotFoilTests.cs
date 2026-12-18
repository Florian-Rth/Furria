using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;
using static Furria.Api.Tests.Clothing.PrintSteps;

namespace Furria.Api.Tests.Clothing;

public sealed class RestorePlotFoilTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public RestorePlotFoilTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_PutTheFoilBackInUseOutOfStock_When_ItIsRetired()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var gold = await RetiredFoilAsync(warden);

        var response = await warden.POSTAsync<RestorePlotFoil, RestorePlotFoilRequest>(
            new() { PlotFoilId = gold }
        );

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx.Expected.PlotFoil(gold).ToBeLiveAndOutOfStock().AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnNotFound_When_TheFoilIsLive()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var gold = await FoilAsync(warden, "Gold");

        var response = await warden.POSTAsync<RestorePlotFoil, RestorePlotFoilRequest>(
            new() { PlotFoilId = gold }
        );

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    private static async Task<int> RetiredFoilAsync(HttpClient warden)
    {
        var gold = await FoilAsync(warden, "Gold");
        await TemplateAsync(warden, "Name hinten", [TextSlot(PrintPlacement.BackTop, gold)]);
        await warden.DELETEAsync<DeletePlotFoil, DeletePlotFoilRequest>(
            new() { PlotFoilId = gold }
        );
        return gold;
    }
}
