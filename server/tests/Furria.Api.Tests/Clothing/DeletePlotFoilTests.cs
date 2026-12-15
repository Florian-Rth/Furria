using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;
using static Furria.Api.Tests.Clothing.PrintSteps;

namespace Furria.Api.Tests.Clothing;

public sealed class DeletePlotFoilTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public DeletePlotFoilTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_DeleteTheFoil_When_NoTemplateUsesIt()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var gold = await FoilAsync(warden, "Gold");

        var response = await warden.DELETEAsync<DeletePlotFoil, DeletePlotFoilRequest>(
            new() { PlotFoilId = gold }
        );

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx.Expected.PlotFoil(gold).ToNotExist().AssertAsync(ct);
    }

    [Fact]
    public async Task Should_RetireTheFoilInsteadOfDeletingIt_When_ATemplateUsesIt()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var gold = await FoilAsync(warden, "Gold");
        await TemplateAsync(warden, "Name hinten", [TextSlot(PrintPlacement.BackTop, gold)]);

        var response = await warden.DELETEAsync<DeletePlotFoil, DeletePlotFoilRequest>(
            new() { PlotFoilId = gold }
        );

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx
            .Expected.PlotFoil(gold)
            .ToBeRetiredAt(_fixture.TimeProvider.GetUtcNow())
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnNotFound_When_TheFoilIsAlreadyRetired()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var gold = await FoilAsync(warden, "Gold");
        await TemplateAsync(warden, "Name hinten", [TextSlot(PrintPlacement.BackTop, gold)]);
        await warden.DELETEAsync<DeletePlotFoil, DeletePlotFoilRequest>(
            new() { PlotFoilId = gold }
        );

        var response = await warden.DELETEAsync<DeletePlotFoil, DeletePlotFoilRequest>(
            new() { PlotFoilId = gold }
        );

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }
}
