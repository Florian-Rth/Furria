using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;
using static Furria.Api.Tests.Clothing.DesignSteps;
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

    [Fact]
    public async Task Should_RetireTheFoilAndKeepListingIt_When_OnlyAnOrderedDesignStillUsesIt()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenMemberAndShirt(builder), ct);
        var shirt = await PersonalisableShirtAsync(ctx, ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var silver = await FoilAsync(warden, "Silber", "#C0C0C0");
        var templateId = await TemplateAsync(
            warden,
            "Name",
            [TextSlot(PrintPlacement.BackTop, silver)]
        );
        await OrderDesignAsync(
            member,
            shirt.VariantId,
            Design(On(shirt.BackAreaId, TextLayer(silver)))
        );
        await warden.DELETEAsync<DeletePrintTemplate, DeletePrintTemplateRequest>(
            new() { PrintTemplateId = templateId }
        );

        var response = await warden.DELETEAsync<DeletePlotFoil, DeletePlotFoilRequest>(
            new() { PlotFoilId = silver }
        );

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        var (_, foils) = await warden.GETAsync<GetPlotFoils, GetPlotFoilsResponse>();
        Assert.Contains(
            (silver, false, true),
            foils.Foils.Select(foil => (foil.PlotFoilId, foil.IsUsedByTemplates, foil.IsRetired))
        );
    }
}
