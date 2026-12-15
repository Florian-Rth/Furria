using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;
using static Furria.Api.Tests.Clothing.PrintSteps;

namespace Furria.Api.Tests.Clothing;

public sealed class GetPlotFoilsTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public GetPlotFoilsTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_ListTheLiveAndTheStillUsedRetiredFoilsInOrder_When_TheWardenOpensTheFoils()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var white = await FoilAsync(warden, "Weiß", White, sortOrder: 2);
        var gold = await FoilAsync(warden, "Gold", Gold, sortOrder: 1);
        var retired = await FoilAsync(warden, "Silber", "#C0C0C0", sortOrder: 3);
        var gone = await FoilAsync(warden, "Bronze", "#CD7F32", sortOrder: 4);
        await warden.DELETEAsync<DeletePlotFoil, DeletePlotFoilRequest>(
            new() { PlotFoilId = gone }
        );
        await TemplateAsync(
            warden,
            "Name hinten",
            [TextSlot(PrintPlacement.BackTop, gold), TextSlot(PrintPlacement.BackCenter, retired)]
        );
        await warden.DELETEAsync<DeletePlotFoil, DeletePlotFoilRequest>(
            new() { PlotFoilId = retired }
        );

        var (response, result) = await warden.GETAsync<GetPlotFoils, GetPlotFoilsResponse>();

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(
            [(gold, true, false), (white, false, false), (retired, true, true)],
            result.Foils.Select(foil => (foil.PlotFoilId, foil.IsUsedByTemplates, foil.IsRetired))
        );
    }
}
