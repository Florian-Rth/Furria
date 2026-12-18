using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;
using static Furria.Api.Tests.Clothing.PrintSteps;

namespace Furria.Api.Tests.Clothing;

public sealed class GetManagedClothingArticleByIdTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public GetManagedClothingArticleByIdTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_ShowEveryVariantInGridOrder_When_TheWardenOpensAnArticle()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder =>
                WardenAndMember(builder)
                    .Clothing(clothing =>
                        HoodieInBlackAndRed(clothing)
                            .AddClothingVariant(
                                "hoodie-red-xxl",
                                Hoodie,
                                "Rot",
                                "XXL",
                                colourHex: "#C8102E",
                                surchargeCents: 3_00,
                                isActive: false
                            )
                    ),
            ct
        );
        var client = await ctx.Identity.ClientForAsync(Warden, ct);

        var (response, result) = await client.GETAsync<
            GetManagedClothingArticleById,
            GetManagedClothingArticleByIdRequest,
            GetManagedClothingArticleByIdResponse
        >(new() { ClothingArticleId = ctx.Clothing.Articles.IdOf(Hoodie) });

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(
            (
                "Vereinshoodie",
                ClothingArticleKind.Sale,
                ClothingAudience.AllMembers,
                35_00,
                ClothingSilhouette.Hoodie
            ),
            (result.Name, result.Kind, result.Audience, result.BasePriceCents, result.Silhouette)
        );
        Assert.Equal(
            [
                ("Schwarz", "M", 0, true),
                ("Schwarz", "XXL", 3_00, true),
                ("Rot", "M", 0, true),
                ("Rot", "XXL", 3_00, false),
            ],
            result.Variants.Select(variant =>
                (variant.ColourName, variant.Size, variant.SurchargeCents, variant.IsActive)
            )
        );
        Assert.Equal(
            ctx.Clothing.Variants.IdOf(HoodieBlackM),
            result.Variants[0].ClothingVariantId
        );
        Assert.Empty(result.Groups);
        Assert.Null(result.FrontPhoto);
        Assert.Null(result.BackPhoto);
    }

    [Fact]
    public async Task Should_ShowThePrintAreasInOrder_When_TheArticleIsPersonalisable()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenMemberAndShirt(builder), ct);
        var client = await ctx.Identity.ClientForAsync(Warden, ct);
        var shirtId = ctx.Clothing.Articles.IdOf(Shirt);
        await PrintAreasAsync(
            client,
            shirtId,
            Area("Rücken oben", PrintSide.Back, PrintPlacement.BackTop),
            Area("Brust links", PrintSide.Front, PrintPlacement.BreastLeft)
        );

        var (response, result) = await client.GETAsync<
            GetManagedClothingArticleById,
            GetManagedClothingArticleByIdRequest,
            GetManagedClothingArticleByIdResponse
        >(new() { ClothingArticleId = shirtId });

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(
            [
                ("Rücken oben", PrintSide.Back, PrintPlacement.BackTop),
                ("Brust links", PrintSide.Front, PrintPlacement.BreastLeft),
            ],
            result.PrintAreas.Select(area => (area.Name, area.Side, area.Placement))
        );
    }

    [Fact]
    public async Task Should_StillShowTheArticle_When_ItIsArchived()
    {
        var ct = TestContext.Current.CancellationToken;
        var archivedAt = _fixture.TimeProvider.GetUtcNow().AddDays(-2);
        var ctx = await _fixture.BuildAsync(
            builder =>
                WardenAndMember(builder)
                    .Clothing(clothing =>
                        clothing.AddClothingArticle(Hoodie, "Vereinshoodie", archivedAt: archivedAt)
                    ),
            ct
        );
        var client = await ctx.Identity.ClientForAsync(Warden, ct);

        var (response, result) = await client.GETAsync<
            GetManagedClothingArticleById,
            GetManagedClothingArticleByIdRequest,
            GetManagedClothingArticleByIdResponse
        >(new() { ClothingArticleId = ctx.Clothing.Articles.IdOf(Hoodie) });

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(archivedAt, result.ArchivedAt);
    }

    [Fact]
    public async Task Should_FlagTheAudienceAsGone_When_EveryGroupOfTheArticleIsArchived()
    {
        var ct = TestContext.Current.CancellationToken;
        var archivedOn = DateOnly.FromDateTime(_fixture.TimeProvider.GetUtcNow().UtcDateTime);
        var ctx = await _fixture.BuildAsync(
            builder =>
                WardenAndMember(builder)
                    .Groups(groups =>
                        groups.AddGroup("old-guard", "Alte Garde", archivedOn: archivedOn)
                    )
                    .Clothing(clothing =>
                        clothing.AddClothingArticle(
                            Hoodie,
                            "Alte Uniform",
                            groupAliases: ["old-guard"]
                        )
                    ),
            ct
        );
        var client = await ctx.Identity.ClientForAsync(Warden, ct);

        var (_, result) = await client.GETAsync<
            GetManagedClothingArticleById,
            GetManagedClothingArticleByIdRequest,
            GetManagedClothingArticleByIdResponse
        >(new() { ClothingArticleId = ctx.Clothing.Articles.IdOf(Hoodie) });

        Assert.True(result.AudienceGone);
    }
}
