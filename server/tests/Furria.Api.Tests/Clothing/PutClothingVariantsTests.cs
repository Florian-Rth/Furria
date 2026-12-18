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

    [Fact]
    public async Task Should_SwitchAReferencedVariantOffInsteadOfDeletingIt_When_TheWardenDropsItFromTheGrid()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(
            clothing => HoodieInBlackAndRed(clothing).AddClothingReceipt(HoodieBlackXxl, 1),
            ct
        );
        var articleId = ctx.Clothing.Articles.IdOf(Hoodie);
        var blackXxl = ctx.Clothing.Variants.IdOf(HoodieBlackXxl);

        var response = await PutAsync(
            ctx,
            articleId,
            ct,
            Variant(ctx.Clothing.Variants.IdOf(HoodieBlackM), "Schwarz", Black, "M"),
            Variant(ctx.Clothing.Variants.IdOf(HoodieRedM), "Rot", Red, "M")
        );

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx
            .Expected.ClothingArticle(articleId)
            .ToHaveVariants(
                ("Schwarz", Black, "M", 0, true),
                ("Rot", Red, "M", 0, true),
                ("Schwarz", Black, "XXL", 3_00, false)
            )
            .ClothingArticle(articleId)
            .ToKeepVariant(blackXxl, "Schwarz", "XXL")
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_SwitchAVariantOff_When_ItIsDroppedButABatchStillOrdersItForTheShelf()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(
            clothing =>
                HoodieInBlackAndRed(clothing)
                    .AddClothingBatch(
                        "batch",
                        "Winterbestellung",
                        _fixture.TimeProvider.GetUtcNow().AddDays(3),
                        [Hoodie]
                    )
                    .AddClothingBatchStockQuantity("batch", HoodieBlackXxl, 2),
            ct
        );
        var articleId = ctx.Clothing.Articles.IdOf(Hoodie);

        var response = await PutAsync(
            ctx,
            articleId,
            ct,
            Variant(ctx.Clothing.Variants.IdOf(HoodieBlackM), "Schwarz", Black, "M"),
            Variant(ctx.Clothing.Variants.IdOf(HoodieRedM), "Rot", Red, "M")
        );

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx
            .Expected.ClothingArticle(articleId)
            .ToKeepVariant(ctx.Clothing.Variants.IdOf(HoodieBlackXxl), "Schwarz", "XXL")
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_AReferencedVariantChangesItsSize()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(
            clothing => HoodieInBlackAndRed(clothing).AddClothingReceipt(HoodieBlackM, 1),
            ct
        );

        var response = await PutAsync(
            ctx,
            ctx.Clothing.Articles.IdOf(Hoodie),
            ct,
            Variant(ctx.Clothing.Variants.IdOf(HoodieBlackM), "Schwarz", Black, "L")
        );

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_AVariantWithOpenLinesIsSwitchedOff()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(
            clothing =>
                HoodieInBlackAndRed(clothing)
                    .AddClothingOrder("order", Member, _fixture.TimeProvider.GetUtcNow())
                    .AddClothingOrderLine(
                        "line",
                        "order",
                        HoodieRedM,
                        supply: ClothingSupply.Waiting
                    ),
            ct
        );
        var redM = ctx.Clothing.Variants.IdOf(HoodieRedM);

        var response = await PutAsync(
            ctx,
            ctx.Clothing.Articles.IdOf(Hoodie),
            ct,
            Variant(redM, "Rot", Red, "M", isActive: false)
        );

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        await ctx.Expected.ClothingVariant(redM).ToBeActive(true).AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_TheGridChangedSinceTheWardenLoadedIt()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(clothing => HoodieInBlackAndRed(clothing), ct);
        var articleId = ctx.Clothing.Articles.IdOf(Hoodie);
        var loadedVersion = await VersionOfAsync(ctx, articleId, ct);
        await PutAsync(ctx, articleId, ct, Variant(null, "Grün", "#00FF00", "M"));

        var response = await PutAtVersionAsync(
            ctx,
            articleId,
            loadedVersion,
            ct,
            Variant(null, "Blau", "#0000FF", "M")
        );

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        await ctx
            .Expected.ClothingArticle(articleId)
            .ToHaveVariants(("Grün", "#00FF00", "M", 0, true))
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_SaveTheGrid_When_OnlyTheArticleBasicsChangedSinceLoading()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(clothing => HoodieInBlackAndRed(clothing), ct);
        var articleId = ctx.Clothing.Articles.IdOf(Hoodie);
        var loadedVersion = await VersionOfAsync(ctx, articleId, ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var renamed = await warden.PUTAsync<PutClothingArticle, PutClothingArticleRequest>(
            new()
            {
                ClothingArticleId = articleId,
                Name = "Neuer Hoodie",
                Kind = ClothingArticleKind.Sale,
                Category = ClothingCategory.Tops,
                BasePriceCents = 40_00,
                Silhouette = ClothingSilhouette.Hoodie,
                IsPersonalisable = false,
                Audience = ClothingAudience.AllMembers,
                GroupIds = [],
            }
        );
        renamed.EnsureSuccessStatusCode();

        var response = await PutAtVersionAsync(
            ctx,
            articleId,
            loadedVersion,
            ct,
            Variant(null, "Blau", "#0000FF", "M")
        );

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx
            .Expected.ClothingArticle(articleId)
            .ToHaveVariants(("Blau", "#0000FF", "M", 0, true))
            .AssertAsync(ct);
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
    ) =>
        await PutAtVersionAsync(
            ctx,
            articleId,
            await VersionOfAsync(ctx, articleId, ct),
            ct,
            variants
        );

    private static async Task<HttpResponseMessage> PutAtVersionAsync(
        SeededContext ctx,
        int articleId,
        int version,
        CancellationToken ct,
        params ClothingVariantDataDto[] variants
    )
    {
        var client = await ctx.Identity.ClientForAsync(Warden, ct);
        return await client.PUTAsync<PutClothingVariants, PutClothingVariantsRequest>(
            new()
            {
                ClothingArticleId = articleId,
                VariantsVersion = version,
                Variants = variants,
            }
        );
    }

    private static async Task<int> VersionOfAsync(
        SeededContext ctx,
        int articleId,
        CancellationToken ct
    )
    {
        var client = await ctx.Identity.ClientForAsync(Warden, ct);
        var (_, article) = await client.GETAsync<
            GetManagedClothingArticleById,
            GetManagedClothingArticleByIdRequest,
            GetManagedClothingArticleByIdResponse
        >(new() { ClothingArticleId = articleId });
        return article.VariantsVersion;
    }

    private Task<SeededContext> BuildAsync(
        Action<ClothingSeedBuilder> clothing,
        CancellationToken ct
    ) => _fixture.BuildAsync(builder => WardenAndMember(builder).Clothing(clothing), ct);
}
