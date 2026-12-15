using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;
using static Furria.Api.Tests.Clothing.PrintSteps;

namespace Furria.Api.Tests.Clothing;

public sealed class PutPlotFoilTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public PutPlotFoilTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_RewriteTheFoil_When_TheWardenMarksItOutOfStock()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var gold = await FoilAsync(warden, "Gold");

        var response = await warden.PUTAsync<PutPlotFoil, PutPlotFoilRequest>(
            Request(gold, isInStock: false)
        );

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx
            .Expected.PlotFoil(gold)
            .ToRead("Gold matt", Gold, PlotFoilMaterial.Flock, false, 2)
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnNotFound_When_TheFoilIsRetired()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var gold = await FoilAsync(warden, "Gold");
        await TemplateAsync(warden, "Name", [TextSlot(PrintPlacement.BackTop, gold)]);
        await warden.DELETEAsync<DeletePlotFoil, DeletePlotFoilRequest>(
            new() { PlotFoilId = gold }
        );

        var response = await warden.PUTAsync<PutPlotFoil, PutPlotFoilRequest>(
            Request(gold, isInStock: true)
        );

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    private static PutPlotFoilRequest Request(int plotFoilId, bool isInStock) =>
        new()
        {
            PlotFoilId = plotFoilId,
            Name = "Gold matt",
            ColourHex = Gold,
            Material = PlotFoilMaterial.Flock,
            IsInStock = isInStock,
            SortOrder = 2,
        };
}
