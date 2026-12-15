using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;
using static Furria.Api.Tests.Clothing.PrintSteps;

namespace Furria.Api.Tests.Clothing;

public sealed class PostPrintTemplateTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public PostPrintTemplateTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_KeepTheTemplateWithItsSlotsInOrder_When_TheWardenAddsOne()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var gold = await FoilAsync(warden, "Gold");
        var white = await FoilAsync(warden, "Weiß", White);

        var (response, result) = await PostAsync(
            warden,
            LogoSlot(PrintPlacement.BreastLeft, gold),
            TextSlot(
                PrintPlacement.BackTop,
                white,
                maxChars: 14,
                font: PlotFont.Script,
                textHeightMm: 55
            ),
            NumberSlot(PrintPlacement.BackCenter, white, textHeightMm: 180)
        );

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        await ctx
            .Expected.PrintTemplate(result.PrintTemplateId)
            .ToRead("Garde-Trikot", 3, true)
            .PrintTemplate(result.PrintTemplateId)
            .ToHaveSlots(
                (PrintPlacement.BreastLeft, PrintElement.Logo, null, null, null, gold),
                (PrintPlacement.BackTop, PrintElement.Text, 14, PlotFont.Script, 55, white),
                (PrintPlacement.BackCenter, PrintElement.Number, 2, PlotFont.Clear, 180, white)
            )
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnBadRequest_When_APlacementComesTwice()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var gold = await FoilAsync(warden, "Gold");

        var (response, _) = await PostAsync(
            warden,
            TextSlot(PrintPlacement.BackTop, gold),
            NumberSlot(PrintPlacement.BackTop, gold)
        );

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnBadRequest_When_ALogoSlotNamesAFont()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var gold = await FoilAsync(warden, "Gold");

        var (response, _) = await PostAsync(
            warden,
            LogoSlot(PrintPlacement.BreastLeft, gold) with
            {
                FontKey = PlotFont.Block,
            }
        );

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnBadRequest_When_ATextSlotHasNoTextHeight()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var gold = await FoilAsync(warden, "Gold");

        var (response, _) = await PostAsync(
            warden,
            TextSlot(PrintPlacement.BackTop, gold) with
            {
                TextHeightMm = null,
            }
        );

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnBadRequest_When_ANumberIsTallerThanThirtyCentimetres()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var gold = await FoilAsync(warden, "Gold");

        var (response, _) = await PostAsync(
            warden,
            NumberSlot(PrintPlacement.BackCenter, gold, textHeightMm: 301)
        );

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnBadRequest_When_ALogoSlotHasATextHeight()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var gold = await FoilAsync(warden, "Gold");

        var (response, _) = await PostAsync(
            warden,
            LogoSlot(PrintPlacement.BreastLeft, gold) with
            {
                TextHeightMm = 60,
            }
        );

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnBadRequest_When_ANumberAllowsMoreThanThreeDigits()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var gold = await FoilAsync(warden, "Gold");

        var (response, _) = await PostAsync(
            warden,
            NumberSlot(PrintPlacement.BackCenter, gold) with
            {
                MaxChars = 4,
            }
        );

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnNotFound_When_ASlotNamesAnUnknownFoil()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var gold = await FoilAsync(warden, "Gold");
        await warden.DELETEAsync<DeletePlotFoil, DeletePlotFoilRequest>(
            new() { PlotFoilId = gold }
        );

        var (response, _) = await PostAsync(warden, TextSlot(PrintPlacement.BackTop, gold));

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_ASlotNamesARetiredFoil()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var gold = await FoilAsync(warden, "Gold");
        await TemplateAsync(warden, "Wappen", [LogoSlot(PrintPlacement.BreastLeft, gold)]);
        await warden.DELETEAsync<DeletePlotFoil, DeletePlotFoilRequest>(
            new() { PlotFoilId = gold }
        );

        var (response, _) = await PostAsync(warden, TextSlot(PrintPlacement.BackTop, gold));

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
    }

    private static Task<TestResult<PostPrintTemplateResponse>> PostAsync(
        HttpClient warden,
        params PrintTemplateSlotDataDto[] slots
    ) =>
        warden.POSTAsync<PostPrintTemplate, PostPrintTemplateRequest, PostPrintTemplateResponse>(
            new()
            {
                Name = "Garde-Trikot",
                SortOrder = 3,
                IsActive = true,
                Slots = slots,
            }
        );
}
