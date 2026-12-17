using System.Globalization;
using System.Net;
using System.Text;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;
using static Furria.Api.Tests.Clothing.DesignSteps;
using static Furria.Api.Tests.Clothing.PrintSteps;

namespace Furria.Api.Tests.Clothing;

public sealed class QuoteClothingDesignTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public QuoteClothingDesignTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_PriceEachAreaByItsHeightRoundedUpToWholeCentimetres_When_AMemberAsksForAQuote()
    {
        var ct = TestContext.Current.CancellationToken;
        var (ctx, shirt) = await BuildAsync(ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);

        var (response, result) = await QuoteAsync(
            member,
            shirt.ArticleId,
            Design(
                On(shirt.BreastAreaId, TextLayer(shirt.WhiteFoilId, xMm: 10, yMm: 5)),
                On(
                    shirt.BackAreaId,
                    TextLayer(shirt.WhiteFoilId, "FCC"),
                    TextLayer(shirt.WhiteFoilId, "10", yMm: 50.5)
                )
            )
        );

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(
            [
                (shirt.BreastAreaId, 42.0, 5 * RateCentsPerCm),
                (shirt.BackAreaId, 92.5, 10 * RateCentsPerCm),
            ],
            result.Areas.Select(area => (area.PrintAreaId, area.DesignHeightMm, area.PriceCents))
        );
        Assert.Equal(15 * RateCentsPerCm, result.PrintPriceCents);
    }

    [Fact]
    public async Task Should_MeasureTheTurnedLayer_When_ALayerIsScaledAndRotated()
    {
        var ct = TestContext.Current.CancellationToken;
        var (ctx, shirt) = await BuildAsync(ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);

        var (response, result) = await QuoteAsync(
            member,
            shirt.ArticleId,
            Design(
                On(
                    shirt.BackAreaId,
                    TextLayer(shirt.WhiteFoilId, xMm: 50, yMm: 10, rotationDeg: 90, scale: 0.5)
                )
            )
        );

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(
            (10.0, RateCentsPerCm),
            (result.Areas[0].DesignHeightMm, result.PrintPriceCents)
        );
    }

    [Fact]
    public async Task Should_RefuseTheDesign_When_ALayerReachesPastItsArea()
    {
        var ct = TestContext.Current.CancellationToken;
        var (ctx, shirt) = await BuildAsync(ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);

        var (response, _) = await QuoteAsync(
            member,
            shirt.ArticleId,
            Design(On(shirt.BreastAreaId, TextLayer(shirt.WhiteFoilId, xMm: 90)))
        );

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
        Assert.Equal([DesignRefusedKey], await ErrorKeysOfAsync(response, ct));
    }

    [Fact]
    public async Task Should_RefuseTheDesign_When_ThePathIsNoDrawableOutline()
    {
        var ct = TestContext.Current.CancellationToken;
        var (ctx, shirt) = await BuildAsync(ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);

        var (response, _) = await QuoteAsync(
            member,
            shirt.ArticleId,
            Design(
                On(
                    shirt.BreastAreaId,
                    TextLayer(shirt.WhiteFoilId, pathData: "M0 0A5 5 0 0 1 10 0")
                )
            )
        );

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
        Assert.Equal([DesignRefusedKey], await ErrorKeysOfAsync(response, ct));
    }

    [Fact]
    public async Task Should_RefuseTheDesign_When_ThePathHasNoHeight()
    {
        var ct = TestContext.Current.CancellationToken;
        var (ctx, shirt) = await BuildAsync(ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);

        var (response, _) = await QuoteAsync(
            member,
            shirt.ArticleId,
            Design(On(shirt.BreastAreaId, TextLayer(shirt.WhiteFoilId, pathData: "M0 0L50 0Z")))
        );

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
        Assert.Equal([DesignRefusedKey], await ErrorKeysOfAsync(response, ct));
    }

    [Fact]
    public async Task Should_ReturnBadRequest_When_AnAreaOrLayerIsNull()
    {
        var ct = TestContext.Current.CancellationToken;
        var (ctx, shirt) = await BuildAsync(ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var article = shirt.ArticleId.ToString(CultureInfo.InvariantCulture);
        var area = shirt.BackAreaId.ToString(CultureInfo.InvariantCulture);

        var nullArea = await QuoteRawAsync(
            member,
            $$$"""{"clothingArticleId":{{{article}}},"design":{"printTemplateId":null,"areas":[null]}}""",
            ct
        );
        var nullLayer = await QuoteRawAsync(
            member,
            $$$"""{"clothingArticleId":{{{article}}},"design":{"printTemplateId":null,"areas":[{"printAreaId":{{{area}}},"layers":[null]}]}}""",
            ct
        );

        Assert.Equal(
            (HttpStatusCode.BadRequest, HttpStatusCode.BadRequest),
            (nullArea.StatusCode, nullLayer.StatusCode)
        );
    }

    [Fact]
    public async Task Should_RefuseTheDesign_When_TheFoilIsNotInStock()
    {
        var ct = TestContext.Current.CancellationToken;
        var (ctx, shirt) = await BuildAsync(ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var glitter = await FoilAsync(warden, "Glitzer", isInStock: false);

        var (response, _) = await QuoteAsync(
            member,
            shirt.ArticleId,
            Design(On(shirt.BreastAreaId, TextLayer(glitter)))
        );

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        Assert.Equal([DesignRefusedKey], await ErrorKeysOfAsync(response, ct));
    }

    [Fact]
    public async Task Should_RefuseTheDesignAsUnknown_When_TheLogoIsAnotherMembersOwn()
    {
        var ct = TestContext.Current.CancellationToken;
        var (ctx, shirt) = await BuildAsync(ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var other = await ctx.Identity.ClientForAsync(SecondMember, ct);
        var foreignLogo = await MyLogoAsync(other, "Jonas' Stern");

        var (response, _) = await QuoteAsync(
            member,
            shirt.ArticleId,
            Design(On(shirt.BreastAreaId, LogoLayer(foreignLogo, shirt.WhiteFoilId)))
        );

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.Equal([DesignRefusedKey], await ErrorKeysOfAsync(response, ct));
    }

    [Fact]
    public async Task Should_ReturnConflict_When_TheArticleCannotBePersonalised()
    {
        var ct = TestContext.Current.CancellationToken;
        var (ctx, shirt) = await BuildAsync(ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);

        var (response, _) = await QuoteAsync(
            member,
            ctx.Clothing.Articles.IdOf(Hoodie),
            Design(On(shirt.BreastAreaId, TextLayer(shirt.WhiteFoilId)))
        );

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        Assert.Equal(["conflict"], await ErrorKeysOfAsync(response, ct));
    }

    [Fact]
    public async Task Should_ReturnConflict_When_NoPrintRateIsSet()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder => WithSecondMember(WardenMemberShirtAndHoodie(builder)),
            ct
        );
        var shirt = await PersonalisableShirtAsync(ctx, ct, rateCentsPerCm: 0);
        var member = await ctx.Identity.ClientForAsync(Member, ct);

        var (response, _) = await QuoteAsync(member, shirt.ArticleId, NameOnTheBack(shirt));

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
    }

    [Fact]
    public async Task Should_PriceTheTemplateDesign_When_EverySlotIsFilledWithItsElement()
    {
        var ct = TestContext.Current.CancellationToken;
        var (ctx, shirt) = await BuildAsync(ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var templateId = await JerseyTemplateAsync(warden, shirt, maxChars: 12);
        var crest = await GroupLogoAsync(warden, ctx.Groups.Groups.IdOf(Guard), "Gardewappen");

        var (response, result) = await QuoteAsync(
            member,
            shirt.ArticleId,
            FromTemplate(
                templateId,
                On(shirt.BreastAreaId, LogoLayer(crest, shirt.WhiteFoilId, heightMm: 35)),
                On(shirt.BackAreaId, TextLayer(shirt.WhiteFoilId))
            )
        );

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal((4 + 5) * RateCentsPerCm, result.PrintPriceCents);
    }

    [Fact]
    public async Task Should_RefuseTheTemplateDesign_When_TheNameIsLongerThanTheSlotAllows()
    {
        var ct = TestContext.Current.CancellationToken;
        var (ctx, shirt) = await BuildAsync(ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var templateId = await JerseyTemplateAsync(warden, shirt, maxChars: 3);
        var crest = await GroupLogoAsync(warden, ctx.Groups.Groups.IdOf(Guard), "Gardewappen");

        var (response, _) = await QuoteAsync(
            member,
            shirt.ArticleId,
            FromTemplate(
                templateId,
                On(shirt.BreastAreaId, LogoLayer(crest, shirt.WhiteFoilId)),
                On(shirt.BackAreaId, TextLayer(shirt.WhiteFoilId, "MIRA"))
            )
        );

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
        Assert.Equal([DesignRefusedKey], await ErrorKeysOfAsync(response, ct));
    }

    [Fact]
    public async Task Should_RefuseTheTemplateDesign_When_TheNameIsTallerThanItsPartOfTheTemplate()
    {
        var ct = TestContext.Current.CancellationToken;
        var (ctx, shirt) = await BuildAsync(ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var templateId = await JerseyTemplateAsync(warden, shirt, maxChars: 12, boxHeight: 0.4);
        var crest = await GroupLogoAsync(warden, ctx.Groups.Groups.IdOf(Guard), "Gardewappen");

        var (response, _) = await QuoteAsync(
            member,
            shirt.ArticleId,
            FromTemplate(
                templateId,
                On(shirt.BreastAreaId, LogoLayer(crest, shirt.WhiteFoilId)),
                On(shirt.BackAreaId, TextLayer(shirt.WhiteFoilId, pathData: Outline20By42))
            )
        );

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
        Assert.Equal([DesignRefusedKey], await ErrorKeysOfAsync(response, ct));
    }

    [Fact]
    public async Task Should_PriceTheTemplateDesign_When_TheNameOvershootsItsPartByLessThanATenthOfAMillimetre()
    {
        var ct = TestContext.Current.CancellationToken;
        var (ctx, shirt) = await BuildAsync(ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var templateId = await JerseyTemplateAsync(warden, shirt, maxChars: 12, boxHeight: 0.42);
        var crest = await GroupLogoAsync(warden, ctx.Groups.Groups.IdOf(Guard), "Gardewappen");

        var (response, _) = await QuoteAsync(
            member,
            shirt.ArticleId,
            FromTemplate(
                templateId,
                On(shirt.BreastAreaId, LogoLayer(crest, shirt.WhiteFoilId)),
                On(shirt.BackAreaId, TextLayer(shirt.WhiteFoilId, pathData: "M0 0H20V42.05H0Z"))
            )
        );

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task Should_RefuseTheTemplateDesign_When_ASlotIsLeftEmpty()
    {
        var ct = TestContext.Current.CancellationToken;
        var (ctx, shirt) = await BuildAsync(ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var templateId = await JerseyTemplateAsync(warden, shirt, maxChars: 12);

        var (response, _) = await QuoteAsync(
            member,
            shirt.ArticleId,
            FromTemplate(templateId, On(shirt.BackAreaId, TextLayer(shirt.WhiteFoilId)))
        );

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
        Assert.Equal([DesignRefusedKey], await ErrorKeysOfAsync(response, ct));
    }

    [Fact]
    public async Task Should_RefuseTheDesignAsUnknown_When_TheTemplateDoesNotExist()
    {
        var ct = TestContext.Current.CancellationToken;
        var (ctx, shirt) = await BuildAsync(ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);

        var (response, _) = await QuoteAsync(
            member,
            shirt.ArticleId,
            FromTemplate(int.MaxValue, On(shirt.BackAreaId, TextLayer(shirt.WhiteFoilId)))
        );

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.Equal([DesignRefusedKey], await ErrorKeysOfAsync(response, ct));
    }

    [Fact]
    public async Task Should_PriceTheWholeBackPrint_When_FixedGroupAndMemberPartsShareOneArea()
    {
        var ct = TestContext.Current.CancellationToken;
        var (ctx, shirt) = await BuildAsync(ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var club = await ClubLogoAsync(warden, "Vereinswappen");
        var own = await MyLogoAsync(member, "Stern");
        var guardName = await GuardNameAsync(member, shirt);
        var templateId = await BackPrintAsync(warden, shirt, club);

        var (response, result) = await QuoteAsync(
            member,
            shirt.ArticleId,
            FromTemplate(templateId, BackPrint(shirt, "FCC", guardName, club, own))
        );

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(10 * RateCentsPerCm, result.PrintPriceCents);
    }

    [Theory]
    [InlineData("SV Anderswo", true, true)]
    [InlineData("FCC", false, true)]
    [InlineData("FCC", true, false)]
    public async Task Should_RefuseTheTemplateDesign_When_AFixedPartOrTheGroupNameIsChanged(
        string clubName,
        bool namesOwnGroup,
        bool keepsClubLogo
    )
    {
        var ct = TestContext.Current.CancellationToken;
        var (ctx, shirt) = await BuildAsync(ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var club = await ClubLogoAsync(warden, "Vereinswappen");
        var own = await MyLogoAsync(member, "Stern");
        var guardName = await GuardNameAsync(member, shirt);
        var templateId = await BackPrintAsync(warden, shirt, club);

        var (response, _) = await QuoteAsync(
            member,
            shirt.ArticleId,
            FromTemplate(
                templateId,
                BackPrint(
                    shirt,
                    clubName,
                    namesOwnGroup ? guardName : "Erfundene Garde",
                    keepsClubLogo ? club : own,
                    own
                )
            )
        );

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
        Assert.Equal([DesignRefusedKey], await ErrorKeysOfAsync(response, ct));
    }

    [Fact]
    public async Task Should_RefuseTheTemplateDesign_When_AFixedPartTakesAnotherFoil()
    {
        var ct = TestContext.Current.CancellationToken;
        var (ctx, shirt) = await BuildAsync(ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var gold = await FoilAsync(warden, "Gold");
        var templateId = await TemplateAsync(
            warden,
            "Rücken",
            [FixedTextSlot(PrintPlacement.BackTop, shirt.WhiteFoilId, "FCC")]
        );

        var (response, _) = await QuoteAsync(
            member,
            shirt.ArticleId,
            FromTemplate(templateId, On(shirt.BackAreaId, TextLayer(gold, "FCC")))
        );

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
    }

    [Fact]
    public async Task Should_RefuseTheClubLogoAsUnknown_When_ItIsUsedOutsideATemplate()
    {
        var ct = TestContext.Current.CancellationToken;
        var (ctx, shirt) = await BuildAsync(ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var club = await ClubLogoAsync(warden, "Vereinswappen");

        var (response, _) = await QuoteAsync(
            member,
            shirt.ArticleId,
            Design(On(shirt.BreastAreaId, LogoLayer(club, shirt.WhiteFoilId)))
        );

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    private static Task<int> BackPrintAsync(HttpClient warden, ShirtSetup shirt, int clubLogoId) =>
        TemplateAsync(
            warden,
            "Rückendruck",
            [
                FixedTextSlot(PrintPlacement.BackTop, shirt.WhiteFoilId, "FCC")
                    .InBox(0, 0, 0.5, 0.5),
                GroupNameSlot(PrintPlacement.BackTop, shirt.WhiteFoilId).InBox(0.5, 0, 0.5, 0.5),
                FixedLogoSlot(PrintPlacement.BackTop, shirt.WhiteFoilId, clubLogoId)
                    .InBox(0, 0.5, 0.5, 0.5),
                LogoSlot(PrintPlacement.BackTop, shirt.WhiteFoilId).InBox(0.5, 0.5, 0.5, 0.5),
            ]
        );

    private static ClothingDesignAreaDataDto BackPrint(
        ShirtSetup shirt,
        string clubName,
        string groupName,
        int clubLogoId,
        int ownLogoId
    ) =>
        On(
            shirt.BackAreaId,
            TextLayer(shirt.WhiteFoilId, clubName),
            TextLayer(shirt.WhiteFoilId, groupName, xMm: 160),
            LogoLayer(clubLogoId, shirt.WhiteFoilId) with
            {
                YMm = 55,
            },
            LogoLayer(ownLogoId, shirt.WhiteFoilId) with
            {
                XMm = 200,
                YMm = 60,
            }
        );

    private static async Task<string> GuardNameAsync(HttpClient member, ShirtSetup shirt)
    {
        var (_, article) = await member.GETAsync<
            GetClothingArticleById,
            GetClothingArticleByIdRequest,
            GetClothingArticleByIdResponse
        >(new() { ClothingArticleId = shirt.ArticleId });
        return Assert.Single(article.OwnGroups).Name;
    }

    private static Task<HttpResponseMessage> QuoteRawAsync(
        HttpClient member,
        string body,
        CancellationToken ct
    ) =>
        member.PostAsync(
            "/api/clothing/designs/quote",
            new StringContent(body, Encoding.UTF8, "application/json"),
            ct
        );

    private static Task<int> JerseyTemplateAsync(
        HttpClient warden,
        ShirtSetup shirt,
        int maxChars,
        double boxHeight = 1
    ) =>
        TemplateAsync(
            warden,
            "Trikot",
            [
                LogoSlot(PrintPlacement.BreastLeft, shirt.WhiteFoilId),
                TextSlot(PrintPlacement.BackTop, shirt.WhiteFoilId, maxChars)
                    .InBox(0, 0, 1, boxHeight),
            ]
        );

    private async Task<(SeededContext, ShirtSetup)> BuildAsync(CancellationToken ct)
    {
        var ctx = await _fixture.BuildAsync(
            builder => WithSecondMember(WardenMemberShirtAndHoodie(builder)),
            ct
        );
        return (ctx, await PersonalisableShirtAsync(ctx, ct));
    }
}
