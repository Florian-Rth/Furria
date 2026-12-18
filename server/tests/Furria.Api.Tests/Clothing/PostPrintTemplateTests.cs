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
            TextSlot(PrintPlacement.BackTop, white, maxChars: 14, font: PlotFont.Script),
            NumberSlot(PrintPlacement.BackCenter, white)
        );

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        await ctx
            .Expected.PrintTemplate(result.PrintTemplateId)
            .ToRead("Garde-Trikot", 3, true)
            .PrintTemplate(result.PrintTemplateId)
            .ToHaveSlots(
                (PrintPlacement.BreastLeft, PrintElement.Logo, null, null, gold),
                (PrintPlacement.BackTop, PrintElement.Text, 14, PlotFont.Script, white),
                (PrintPlacement.BackCenter, PrintElement.Number, 2, PlotFont.Clear, white)
            )
            .AssertAsync(ct);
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

    [Fact]
    public async Task Should_KeepSeveralPartsInOneArea_When_TheWardenBuildsABackPrint()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var gold = await FoilAsync(warden, "Gold");
        var crest = await ClubLogoAsync(warden, "Vereinswappen");

        var (response, result) = await PostAsync(
            warden,
            FixedTextSlot(PrintPlacement.BackTop, gold, " FCC Furria ").InBox(0, 0, 1, 0.25),
            GroupNameSlot(PrintPlacement.BackTop, gold).InBox(0, 0.25, 1, 0.25),
            FixedLogoSlot(PrintPlacement.BackTop, gold, crest).InBox(0, 0.5, 0.5, 0.5),
            LogoSlot(PrintPlacement.BackTop, gold).InBox(0.5, 0.5, 0.5, 0.5)
        );

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        await ctx
            .Expected.PrintTemplate(result.PrintTemplateId)
            .ToHaveParts(
                (PrintPlacement.BackTop, PrintSlotFill.Fixed, "FCC Furria", null, 0, 0.25),
                (PrintPlacement.BackTop, PrintSlotFill.GroupName, null, null, 0.25, 0.25),
                (PrintPlacement.BackTop, PrintSlotFill.Fixed, null, crest, 0.5, 0.5),
                (PrintPlacement.BackTop, PrintSlotFill.Member, null, null, 0.5, 0.5)
            )
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnBadRequest_When_APartReachesPastItsArea()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var gold = await FoilAsync(warden, "Gold");

        var (response, _) = await PostAsync(
            warden,
            TextSlot(PrintPlacement.BackTop, gold).InBox(0.5, 0, 0.6, 1)
        );

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnBadRequest_When_AFixedPartHasNoContentOrAMemberPartBringsOne()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var gold = await FoilAsync(warden, "Gold");

        var (blank, _) = await PostAsync(warden, FixedTextSlot(PrintPlacement.BackTop, gold, "  "));
        var (filled, _) = await PostAsync(
            warden,
            TextSlot(PrintPlacement.BackTop, gold) with
            {
                FixedText = "FCC",
            }
        );

        Assert.Equal(
            (HttpStatusCode.BadRequest, HttpStatusCode.BadRequest),
            (blank.StatusCode, filled.StatusCode)
        );
    }

    [Fact]
    public async Task Should_ReturnNotFound_When_TheFixedLogoIsNoClubLogoOrHasNoImageYet()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var gold = await FoilAsync(warden, "Gold");
        var groupLogo = await GroupLogoAsync(warden, ctx.Groups.Groups.IdOf(Guard), "Garde");
        var pending = await ClubLogoAsync(warden, "Foto", PrintLogoKind.Raster);

        var (foreign, _) = await PostAsync(
            warden,
            FixedLogoSlot(PrintPlacement.BackTop, gold, groupLogo)
        );
        var (waiting, _) = await PostAsync(
            warden,
            FixedLogoSlot(PrintPlacement.BackTop, gold, pending)
        );

        Assert.Equal(
            (HttpStatusCode.NotFound, HttpStatusCode.NotFound),
            (foreign.StatusCode, waiting.StatusCode)
        );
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
