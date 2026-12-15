using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;

namespace Furria.Api.Tests.Clothing;

public sealed class PutClothingVariantsTests : IClassFixture<ApiTestFixture>
{
    private const string Black = "#1A1A1A";
    private const string Red = "#C8102E";

    private readonly ApiTestFixture _fixture;

    public PutClothingVariantsTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_KeepRewriteAddAndDropVariantsInTheGivenOrder_When_TheWardenSavesTheGrid()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(clothing => HoodieInBlackAndRed(clothing), ct);
        var articleId = ctx.Clothing.Articles.IdOf(Hoodie);
        var blackXxl = ctx.Clothing.Variants.IdOf(HoodieBlackXxl);

        var response = await PutAsync(
            ctx,
            articleId,
            ct,
            Variant(null, "Rot", "#c8102e", "L"),
            Variant(blackXxl, "Schwarz", Black, "XXL", surchargeCents: 4_00, isActive: false),
            Variant(ctx.Clothing.Variants.IdOf(HoodieBlackM), " Schwarz ", Black, " M ")
        );

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx
            .Expected.ClothingArticle(articleId)
            .ToHaveVariants(
                ("Rot", Red, "L", 0, true),
                ("Schwarz", Black, "XXL", 4_00, false),
                ("Schwarz", Black, "M", 0, true)
            )
            .ClothingArticle(articleId)
            .ToKeepVariant(blackXxl, "Schwarz", "XXL")
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_SwapTheSizesOfTwoVariants_When_TheWardenTradesThemInOneSave()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(clothing => HoodieInBlackAndRed(clothing), ct);
        var articleId = ctx.Clothing.Articles.IdOf(Hoodie);
        var blackM = ctx.Clothing.Variants.IdOf(HoodieBlackM);
        var blackXxl = ctx.Clothing.Variants.IdOf(HoodieBlackXxl);

        var response = await PutAsync(
            ctx,
            articleId,
            ct,
            Variant(blackM, "Schwarz", Black, "XXL"),
            Variant(blackXxl, "Schwarz", Black, "M"),
            Variant(ctx.Clothing.Variants.IdOf(HoodieRedM), "Rot", Red, "M")
        );

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx
            .Expected.ClothingArticle(articleId)
            .ToKeepVariant(blackM, "Schwarz", "XXL")
            .ClothingArticle(articleId)
            .ToKeepVariant(blackXxl, "Schwarz", "M")
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnBadRequest_When_AColourAndSizeComeTwice()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(clothing => HoodieInBlackAndRed(clothing), ct);

        var response = await PutAsync(
            ctx,
            ctx.Clothing.Articles.IdOf(Hoodie),
            ct,
            Variant(null, "Schwarz", Black, "M"),
            Variant(null, "schwarz", Black, "m")
        );

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnBadRequest_When_AColourCarriesTwoColourValues()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(clothing => HoodieInBlackAndRed(clothing), ct);

        var response = await PutAsync(
            ctx,
            ctx.Clothing.Articles.IdOf(Hoodie),
            ct,
            Variant(null, "Schwarz", Black, "M"),
            Variant(null, "Schwarz", "#000000", "L")
        );

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnUnprocessableEntity_When_ALoanVariantCarriesASurcharge()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(
            clothing =>
                clothing.AddClothingArticle(
                    "uniform",
                    "Gardeuniform",
                    kind: ClothingArticleKind.Loan
                ),
            ct
        );

        var response = await PutAsync(
            ctx,
            ctx.Clothing.Articles.IdOf("uniform"),
            ct,
            Variant(null, "Rot", Red, "38", surchargeCents: 2_00)
        );

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnNotFound_When_AVariantBelongsToAnotherArticle()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(
            clothing =>
                HoodieInBlackAndRed(clothing)
                    .AddClothingArticle("cap", "Vereinscap")
                    .AddClothingVariant("cap-black", "cap", "Schwarz", "Einheitsgröße"),
            ct
        );

        var response = await PutAsync(
            ctx,
            ctx.Clothing.Articles.IdOf(Hoodie),
            ct,
            Variant(ctx.Clothing.Variants.IdOf("cap-black"), "Schwarz", Black, "M")
        );

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_TheArticleIsArchived()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(
            clothing =>
                clothing.AddClothingArticle(
                    Hoodie,
                    "Vereinshoodie",
                    archivedAt: _fixture.TimeProvider.GetUtcNow().AddDays(-1)
                ),
            ct
        );

        var response = await PutAsync(
            ctx,
            ctx.Clothing.Articles.IdOf(Hoodie),
            ct,
            Variant(null, "Schwarz", Black, "M")
        );

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
    }

    private static ClothingVariantDataDto Variant(
        int? variantId,
        string colourName,
        string colourHex,
        string size,
        int surchargeCents = 0,
        bool isActive = true
    ) =>
        new()
        {
            ClothingVariantId = variantId,
            ColourName = colourName,
            ColourHex = colourHex,
            Size = size,
            SurchargeCents = surchargeCents,
            IsActive = isActive,
        };

    private static async Task<HttpResponseMessage> PutAsync(
        SeededContext ctx,
        int articleId,
        CancellationToken ct,
        params ClothingVariantDataDto[] variants
    )
    {
        var client = await ctx.Identity.ClientForAsync(Warden, ct);
        return await client.PUTAsync<PutClothingVariants, PutClothingVariantsRequest>(
            new() { ClothingArticleId = articleId, Variants = variants }
        );
    }

    private Task<SeededContext> BuildAsync(
        Action<ClothingSeedBuilder> clothing,
        CancellationToken ct
    ) => _fixture.BuildAsync(builder => WardenAndMember(builder).Clothing(clothing), ct);
}
