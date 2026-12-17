using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;
using static Furria.Api.Tests.Clothing.PrintSteps;

namespace Furria.Api.Tests.Clothing;

public sealed class GetClothingArticleByIdTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public GetClothingArticleByIdTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_OfferTheActiveVariantsWithTheirPrices_When_AMemberOpensAnArticle()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(
            clothing =>
                HoodieInBlackAndRed(clothing)
                    .AddClothingVariant("hoodie-red-s", Hoodie, "Rot", "S", isActive: false),
            ct
        );

        var (response, result) = await ReadAsync(ctx, ctx.Clothing.Articles.IdOf(Hoodie), ct);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("Vereinshoodie", result.Name);
        Assert.Equal(
            [("Schwarz", "M", 35_00), ("Schwarz", "XXL", 38_00), ("Rot", "M", 35_00)],
            result.Variants.Select(variant =>
                (variant.ColourName, variant.Size, variant.PriceCents)
            )
        );
    }

    [Fact]
    public async Task Should_SayWhichVariantsAreInStock_When_OnlySomeHaveAFreeUnit()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(
            clothing =>
                HoodieInBlackAndRed(clothing)
                    .AddClothingReceipt(HoodieBlackM, 1)
                    .AddClothingReceipt(HoodieRedM, 1)
                    .AddClothingOrder(
                        "order",
                        Warden,
                        _fixture.TimeProvider.GetUtcNow().AddDays(-1)
                    )
                    .AddClothingOrderLine("red", "order", HoodieRedM),
            ct
        );

        var (_, result) = await ReadAsync(ctx, ctx.Clothing.Articles.IdOf(Hoodie), ct);

        Assert.Equal(
            [
                ClothingAvailability.InStock,
                ClothingAvailability.NotInStock,
                ClothingAvailability.NotInStock,
            ],
            result.Variants.Select(variant => variant.Availability)
        );
    }

    [Fact]
    public async Task Should_NameTheMembersGroup_When_TheArticleIsForHerGroup()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(
            clothing =>
                clothing
                    .AddClothingArticle("jacket", "Gardejacke", groupAliases: [Guard, Council])
                    .AddClothingVariant("jacket-m", "jacket", "Rot", "M"),
            ct
        );

        var (response, result) = await ReadAsync(ctx, ctx.Clothing.Articles.IdOf("jacket"), ct);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(["Garde"], result.ForGroups.Select(group => group.Name));
    }

    [Fact]
    public async Task Should_ReturnNotFound_When_TheArticleIsOnlyForAnotherGroup()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(
            clothing =>
                clothing
                    .AddClothingArticle("vest", "Elferratsweste", groupAliases: [Council])
                    .AddClothingVariant("vest-m", "vest", "Rot", "M"),
            ct
        );

        var (response, _) = await ReadAsync(ctx, ctx.Clothing.Articles.IdOf("vest"), ct);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnNotFound_When_TheArticleIsArchived()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(
            clothing =>
                clothing
                    .AddClothingArticle(
                        Hoodie,
                        "Vereinshoodie",
                        archivedAt: _fixture.TimeProvider.GetUtcNow().AddDays(-1)
                    )
                    .AddClothingVariant("hoodie-m", Hoodie, "Rot", "M"),
            ct
        );

        var (response, _) = await ReadAsync(ctx, ctx.Clothing.Articles.IdOf(Hoodie), ct);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Theory]
    [InlineData(null, true)]
    [InlineData(30, false)]
    public async Task Should_SayTheMemberHoldsOne_When_SheHasAnOpenLoanOfTheArticle(
        int? endedAfterDays,
        bool holdsOpenLoan
    )
    {
        var ct = TestContext.Current.CancellationToken;
        var since = new DateOnly(2025, 11, 11);
        var ctx = await BuildAsync(
            clothing =>
                GuardUniform(clothing)
                    .AddClothingLoan(
                        "loan",
                        Member,
                        Uniform38,
                        since,
                        endedAfterDays is { } days ? since.AddDays(days) : null
                    ),
            ct
        );

        var (_, result) = await ReadAsync(ctx, ctx.Clothing.Articles.IdOf(Uniform), ct);

        Assert.Equal(holdsOpenLoan, result.HoldsOpenLoan);
    }

    [Fact]
    public async Task Should_OfferEveryVariantThroughTheBatch_When_TheArticleIsInTheOpenBatch()
    {
        var ct = TestContext.Current.CancellationToken;
        var deadline = _fixture.TimeProvider.GetUtcNow().AddDays(5);
        var ctx = await BuildAsync(
            clothing =>
                HoodieInBlackAndRed(clothing)
                    .AddClothingReceipt(HoodieBlackM, 1)
                    .AddClothingBatch(
                        "batch",
                        "Winterbestellung",
                        deadline,
                        [Hoodie],
                        expectedDeliveryText: "ca. Mitte Februar"
                    ),
            ct
        );

        var (_, result) = await ReadAsync(ctx, ctx.Clothing.Articles.IdOf(Hoodie), ct);

        Assert.All(
            result.Variants,
            variant => Assert.Equal(ClothingAvailability.InBatch, variant.Availability)
        );
        Assert.Equal(
            new ClothingShopBatchDto
            {
                OrderDeadline = deadline,
                ExpectedDeliveryText = "ca. Mitte Februar",
            },
            result.Batch
        );
    }

    [Fact]
    public async Task Should_ShowTheShelfAgain_When_TheBatchDeadlineIsReached()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(
            clothing =>
                HoodieInBlackAndRed(clothing)
                    .AddClothingReceipt(HoodieBlackM, 1)
                    .AddClothingBatch(
                        "batch",
                        "Winterbestellung",
                        _fixture.TimeProvider.GetUtcNow(),
                        [Hoodie]
                    ),
            ct
        );

        var (_, result) = await ReadAsync(ctx, ctx.Clothing.Articles.IdOf(Hoodie), ct);

        Assert.Null(result.Batch);
        Assert.Equal(ClothingAvailability.InStock, result.Variants[0].Availability);
    }

    [Fact]
    public async Task Should_OfferOnlyTheActiveTemplatesWhosePlacementsAllExist_When_TheArticleIsPersonalisable()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenMemberAndShirt(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var shirtId = ctx.Clothing.Articles.IdOf(Shirt);
        var gold = await FoilAsync(warden, "Gold");
        await PrintAreasAsync(
            warden,
            shirtId,
            Area("Brust links", PrintSide.Front, PrintPlacement.BreastLeft),
            Area("Rücken oben", PrintSide.Back, PrintPlacement.BackTop)
        );
        var crest = await TemplateAsync(
            warden,
            "Wappen und Name",
            [LogoSlot(PrintPlacement.BreastLeft, gold), TextSlot(PrintPlacement.BackTop, gold)]
        );
        await TemplateAsync(
            warden,
            "Trikot",
            [TextSlot(PrintPlacement.BackTop, gold), NumberSlot(PrintPlacement.BackCenter, gold)]
        );
        await TemplateAsync(
            warden,
            "Altes Wappen",
            [LogoSlot(PrintPlacement.BreastLeft, gold)],
            isActive: false
        );

        var (response, result) = await ReadAsync(ctx, shirtId, ct);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(
            [PrintPlacement.BreastLeft, PrintPlacement.BackTop],
            result.PrintAreas.Select(area => area.Placement)
        );
        Assert.Equal([crest], result.Templates.Select(template => template.PrintTemplateId));
    }

    [Fact]
    public async Task Should_BringTheFixedLogoAndTheMembersGroups_When_ATemplateUsesThem()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenMemberAndShirt(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var shirtId = ctx.Clothing.Articles.IdOf(Shirt);
        var gold = await FoilAsync(warden, "Gold");
        var crest = await ClubLogoAsync(warden, "Vereinswappen");
        await ClubLogoAsync(warden, "Altes Wappen");
        await PrintAreasAsync(
            warden,
            shirtId,
            Area("Rücken oben", PrintSide.Back, PrintPlacement.BackTop)
        );
        await TemplateAsync(
            warden,
            "Gardeshirt",
            [
                FixedLogoSlot(PrintPlacement.BackTop, gold, crest).InBox(0, 0, 1, 0.5),
                GroupNameSlot(PrintPlacement.BackTop, gold).InBox(0, 0.5, 1, 0.5),
            ]
        );

        var (_, result) = await ReadAsync(ctx, shirtId, ct);

        Assert.Equal([crest], result.FixedLogos.Select(logo => logo.PrintLogoId));
        Assert.Equal(
            [ctx.Groups.Groups.IdOf(Guard)],
            result.OwnGroups.Select(group => group.GroupId)
        );
    }

    [Fact]
    public async Task Should_LeaveATemplateOut_When_OneOfItsFoilsIsNotInStock()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenMemberAndShirt(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var shirtId = ctx.Clothing.Articles.IdOf(Shirt);
        var gold = await FoilAsync(warden, "Gold");
        var white = await FoilAsync(warden, "Weiß", White, isInStock: false);
        await PrintAreasAsync(
            warden,
            shirtId,
            Area("Brust links", PrintSide.Front, PrintPlacement.BreastLeft),
            Area("Rücken oben", PrintSide.Back, PrintPlacement.BackTop)
        );
        var crest = await TemplateAsync(
            warden,
            "Wappen",
            [LogoSlot(PrintPlacement.BreastLeft, gold)]
        );
        await TemplateAsync(
            warden,
            "Wappen und Name",
            [LogoSlot(PrintPlacement.BreastLeft, gold), TextSlot(PrintPlacement.BackTop, white)]
        );

        var (_, result) = await ReadAsync(ctx, shirtId, ct);

        Assert.Equal([crest], result.Templates.Select(template => template.PrintTemplateId));
    }

    [Fact]
    public async Task Should_OfferOnlyFoilsInStockAndEveryPlotFont_When_TheArticleIsPersonalisable()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenMemberAndShirt(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var gold = await FoilAsync(warden, "Gold");
        await FoilAsync(warden, "Weiß", White, isInStock: false);

        var (_, result) = await ReadAsync(ctx, ctx.Clothing.Articles.IdOf(Shirt), ct);

        Assert.Equal([gold], result.Foils.Select(foil => foil.PlotFoilId));
        Assert.Equal(
            [PlotFont.Block, PlotFont.Clear, PlotFont.Classic, PlotFont.Script],
            result.PlotFonts
        );
    }

    [Fact]
    public async Task Should_OfferNoPersonalisation_When_TheArticleIsNotPersonalisable()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(clothing => HoodieInBlackAndRed(clothing), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        await FoilAsync(warden, "Gold");

        var (_, result) = await ReadAsync(ctx, ctx.Clothing.Articles.IdOf(Hoodie), ct);

        Assert.Empty(result.PrintAreas);
        Assert.Empty(result.Templates);
        Assert.Empty(result.Foils);
        Assert.Empty(result.PlotFonts);
    }

    [Fact]
    public async Task Should_OfferPersonalisation_When_TheArticleIsPersonalisableAndAPrintRateIsSet()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenMemberAndShirt(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        await DesignSteps.RateAsync(warden, DesignSteps.RateCentsPerCm);

        var (_, result) = await ReadAsync(ctx, ctx.Clothing.Articles.IdOf(Shirt), ct);

        Assert.True(result.IsPersonalisationOffered);
    }

    [Fact]
    public async Task Should_NotOfferPersonalisation_When_NoPrintRateIsSet()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenMemberAndShirt(builder), ct);

        var (_, result) = await ReadAsync(ctx, ctx.Clothing.Articles.IdOf(Shirt), ct);

        Assert.True(result.IsPersonalisable);
        Assert.False(result.IsPersonalisationOffered);
    }

    [Fact]
    public async Task Should_NotOfferPersonalisation_When_TheArticleIsNotPersonalisable()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(clothing => HoodieInBlackAndRed(clothing), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        await DesignSteps.RateAsync(warden, DesignSteps.RateCentsPerCm);

        var (_, result) = await ReadAsync(ctx, ctx.Clothing.Articles.IdOf(Hoodie), ct);

        Assert.False(result.IsPersonalisationOffered);
    }

    private static async Task<(HttpResponseMessage, GetClothingArticleByIdResponse)> ReadAsync(
        SeededContext ctx,
        int articleId,
        CancellationToken ct
    )
    {
        var client = await ctx.Identity.ClientForAsync(Member, ct);
        var (response, result) = await client.GETAsync<
            GetClothingArticleById,
            GetClothingArticleByIdRequest,
            GetClothingArticleByIdResponse
        >(new() { ClothingArticleId = articleId });
        return (response, result);
    }

    private Task<SeededContext> BuildAsync(
        Action<ClothingSeedBuilder> clothing,
        CancellationToken ct
    ) => _fixture.BuildAsync(builder => WardenAndMember(builder).Clothing(clothing), ct);
}
