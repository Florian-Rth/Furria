using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;

namespace Furria.Api.Tests.Clothing;

public sealed class GetClothingCatalogueTests : IClassFixture<ApiTestFixture>
{
    private static readonly DateOnly JoinedIn2016 = new(2016, 4, 1);
    private static readonly DateOnly EndedIn2020 = new(2020, 6, 30);

    private readonly ApiTestFixture _fixture;

    public GetClothingCatalogueTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_ShowWhatTheMemberMayBuy_When_SheOpensTheStore()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder =>
                WardenAndMember(builder)
                    .Clothing(clothing =>
                        HoodieInBlackAndRed(clothing)
                            .AddClothingArticle("guard-jacket", "Gardejacke", groupAliases: [Guard])
                            .AddClothingVariant("guard-jacket-m", "guard-jacket", "Rot", "M")
                            .AddClothingArticle(
                                "council-vest",
                                "Elferratsweste",
                                groupAliases: [Council]
                            )
                            .AddClothingVariant("council-vest-m", "council-vest", "Rot", "M")
                            .AddClothingArticle(
                                "old-cap",
                                "Alte Mütze",
                                archivedAt: _fixture.TimeProvider.GetUtcNow().AddDays(-1)
                            )
                            .AddClothingVariant("old-cap-one", "old-cap", "Rot", "One")
                            .AddClothingArticle("draft", "Neuer Schal")
                            .AddClothingVariant("draft-one", "draft", "Rot", "One", isActive: false)
                    ),
            ct
        );
        var client = await ctx.Identity.ClientForAsync(Member, ct);

        var (response, result) = await client.GETAsync<
            GetClothingCatalogue,
            GetClothingCatalogueResponse
        >();

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(
            ["Vereinshoodie", "Gardejacke"],
            result.Articles.Select(article => article.Name)
        );
        var hoodie = result.Articles[0];
        Assert.Equal(35_00, hoodie.FromPriceCents);
        Assert.Equal(
            [("Schwarz", "#1A1A1A"), ("Rot", "#C8102E")],
            hoodie.Colours.Select(colour => (colour.ColourName, colour.ColourHex))
        );
        Assert.Empty(hoodie.ForGroups);
        Assert.Equal(["Garde"], result.Articles[1].ForGroups.Select(group => group.Name));
    }

    [Fact]
    public async Task Should_StartThePriceAtTheCheapestOfferedVariant_When_EveryVariantCostsExtra()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder =>
                WardenAndMember(builder)
                    .Clothing(clothing =>
                        clothing
                            .AddClothingArticle(Hoodie, "Vereinshoodie", basePriceCents: 30_00)
                            .AddClothingVariant("xl", Hoodie, "Rot", "XL", surchargeCents: 1_00)
                            .AddClothingVariant("xxl", Hoodie, "Rot", "XXL", surchargeCents: 3_00)
                            .AddClothingVariant(
                                "l",
                                Hoodie,
                                "Rot",
                                "L",
                                surchargeCents: 0,
                                isActive: false
                            )
                    ),
            ct
        );
        var client = await ctx.Identity.ClientForAsync(Member, ct);

        var (_, result) = await client.GETAsync<
            GetClothingCatalogue,
            GetClothingCatalogueResponse
        >();

        Assert.Equal(31_00, Assert.Single(result.Articles).FromPriceCents);
    }

    [Fact]
    public async Task Should_HideGroupArticles_When_TheMemberLeftTheGroupOrTheGroupIsArchived()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder =>
                WardenAndMember(builder)
                    .Groups(groups =>
                        groups
                            .AddGroupMembership(
                                "mira-elferrat",
                                Council,
                                Member,
                                JoinedIn2016,
                                EndedIn2020
                            )
                            .AddGroup("old-guard", "Altgarde", archivedOn: EndedIn2020)
                            .AddGroupMembership("mira-old-guard", "old-guard", Member, JoinedIn2016)
                    )
                    .Clothing(clothing =>
                        HoodieInBlackAndRed(clothing)
                            .AddClothingArticle(
                                "council-vest",
                                "Elferratsweste",
                                groupAliases: [Council]
                            )
                            .AddClothingVariant("council-vest-m", "council-vest", "Rot", "M")
                            .AddClothingArticle(
                                "old-guard-jacket",
                                "Altgardejacke",
                                groupAliases: ["old-guard"]
                            )
                            .AddClothingVariant(
                                "old-guard-jacket-m",
                                "old-guard-jacket",
                                "Rot",
                                "M"
                            )
                    ),
            ct
        );
        var client = await ctx.Identity.ClientForAsync(Member, ct);

        var (_, result) = await client.GETAsync<
            GetClothingCatalogue,
            GetClothingCatalogueResponse
        >();

        Assert.Equal(["Vereinshoodie"], result.Articles.Select(article => article.Name));
    }
}
