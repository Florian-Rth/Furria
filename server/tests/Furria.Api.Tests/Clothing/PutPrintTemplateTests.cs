using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;
using static Furria.Api.Tests.Clothing.PrintSteps;

namespace Furria.Api.Tests.Clothing;

public sealed class PutPrintTemplateTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public PutPrintTemplateTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_RewriteAddAndDropSlotsInTheGivenOrder_When_TheWardenSavesATemplate()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var gold = await FoilAsync(warden, "Gold");
        var white = await FoilAsync(warden, "Weiß", White);
        var templateId = await TemplateAsync(
            warden,
            "Trikot",
            [LogoSlot(PrintPlacement.BreastLeft, gold), TextSlot(PrintPlacement.BackTop, gold)]
        );

        var response = await PutAsync(
            warden,
            templateId,
            isActive: false,
            NumberSlot(PrintPlacement.BackCenter, white),
            TextSlot(PrintPlacement.BackTop, white, maxChars: 20)
        );

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx
            .Expected.PrintTemplate(templateId)
            .ToRead("Trikot neu", 5, false)
            .PrintTemplate(templateId)
            .ToHaveSlots(
                (PrintPlacement.BackCenter, PrintElement.Number, 2, PlotFont.Clear, 200, white),
                (PrintPlacement.BackTop, PrintElement.Text, 20, PlotFont.Block, 60, white)
            )
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_KeepARetiredFoil_When_TheTemplateAlreadyUsesIt()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var gold = await FoilAsync(warden, "Gold");
        var templateId = await TemplateAsync(
            warden,
            "Trikot",
            [TextSlot(PrintPlacement.BackTop, gold)]
        );
        await warden.DELETEAsync<DeletePlotFoil, DeletePlotFoilRequest>(
            new() { PlotFoilId = gold }
        );

        var response = await PutAsync(
            warden,
            templateId,
            isActive: true,
            TextSlot(PrintPlacement.BackTop, gold)
        );

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnNotFound_When_TheTemplateIsUnknown()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var gold = await FoilAsync(warden, "Gold");
        var templateId = await TemplateAsync(
            warden,
            "Trikot",
            [TextSlot(PrintPlacement.BackTop, gold)]
        );
        await warden.DELETEAsync<DeletePrintTemplate, DeletePrintTemplateRequest>(
            new() { PrintTemplateId = templateId }
        );

        var response = await PutAsync(
            warden,
            templateId,
            isActive: true,
            TextSlot(PrintPlacement.BackTop, gold)
        );

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    private static Task<HttpResponseMessage> PutAsync(
        HttpClient warden,
        int templateId,
        bool isActive,
        params PrintTemplateSlotDataDto[] slots
    ) =>
        warden.PUTAsync<PutPrintTemplate, PutPrintTemplateRequest>(
            new()
            {
                PrintTemplateId = templateId,
                Name = "Trikot neu",
                SortOrder = 5,
                IsActive = isActive,
                Slots = slots,
            }
        );
}
