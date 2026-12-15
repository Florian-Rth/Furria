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

public sealed class DeletePrintTemplateTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public DeletePrintTemplateTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_DeleteTheTemplateWithItsSlots_When_TheWardenRemovesIt()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var gold = await FoilAsync(warden, "Gold");
        var templateId = await TemplateAsync(
            warden,
            "Trikot",
            [LogoSlot(PrintPlacement.BreastLeft, gold), TextSlot(PrintPlacement.BackTop, gold)]
        );

        var response = await warden.DELETEAsync<DeletePrintTemplate, DeletePrintTemplateRequest>(
            new() { PrintTemplateId = templateId }
        );

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx.Expected.PrintTemplate(templateId).ToNotExist().AssertAsync(ct);
    }

    [Fact]
    public async Task Should_RetireTheTemplateAndDropItFromTheList_When_ADesignWasMadeFromIt()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenMemberAndShirt(builder), ct);
        var shirt = await PersonalisableShirtAsync(ctx, ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var templateId = await TemplateAsync(
            warden,
            "Name hinten",
            [TextSlot(PrintPlacement.BackTop, shirt.WhiteFoilId)]
        );
        await OrderDesignAsync(
            member,
            shirt.VariantId,
            FromTemplate(templateId, On(shirt.BackAreaId, TextLayer(shirt.WhiteFoilId)))
        );

        var response = await warden.DELETEAsync<DeletePrintTemplate, DeletePrintTemplateRequest>(
            new() { PrintTemplateId = templateId }
        );

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx
            .Expected.PrintTemplate(templateId)
            .ToBeRetiredAt(_fixture.TimeProvider.GetUtcNow())
            .AssertAsync(ct);
        var (_, templates) = await warden.GETAsync<GetPrintTemplates, GetPrintTemplatesResponse>();
        Assert.Empty(templates.Templates);
    }

    [Fact]
    public async Task Should_DeleteItsRetiredFoilOutright_When_TheLastTemplateUsingItGoes()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var gold = await FoilAsync(warden, "Gold");
        var templateId = await TemplateAsync(
            warden,
            "Name",
            [TextSlot(PrintPlacement.BackTop, gold)]
        );
        await warden.DELETEAsync<DeletePlotFoil, DeletePlotFoilRequest>(
            new() { PlotFoilId = gold }
        );

        await warden.DELETEAsync<DeletePrintTemplate, DeletePrintTemplateRequest>(
            new() { PrintTemplateId = templateId }
        );

        await ctx.Expected.PlotFoil(gold).ToNotExist().AssertAsync(ct);
    }

    [Fact]
    public async Task Should_DeleteItsRetiredFoilOutright_When_TheLastTemplateUsingItIsRetired()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenMemberAndShirt(builder), ct);
        var shirt = await PersonalisableShirtAsync(ctx, ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var gold = await FoilAsync(warden, "Gold");
        var templateId = await TemplateAsync(
            warden,
            "Name hinten",
            [TextSlot(PrintPlacement.BackTop, gold)]
        );
        await OrderDesignAsync(
            member,
            shirt.VariantId,
            FromTemplate(templateId, On(shirt.BackAreaId, TextLayer(shirt.WhiteFoilId)))
        );
        await warden.DELETEAsync<DeletePlotFoil, DeletePlotFoilRequest>(
            new() { PlotFoilId = gold }
        );

        await warden.DELETEAsync<DeletePrintTemplate, DeletePrintTemplateRequest>(
            new() { PrintTemplateId = templateId }
        );

        await ctx.Expected.PlotFoil(gold).ToNotExist().AssertAsync(ct);
    }
}
