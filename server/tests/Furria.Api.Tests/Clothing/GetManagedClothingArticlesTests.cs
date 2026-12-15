using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;

namespace Furria.Api.Tests.Clothing;

public sealed class GetManagedClothingArticlesTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public GetManagedClothingArticlesTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_ListLiveArticlesInStoreOrderBeforeArchivedOnes_When_TheWardenOpensTheList()
    {
        var ct = TestContext.Current.CancellationToken;
        var archivedAt = _fixture.TimeProvider.GetUtcNow().AddDays(-5);
        var ctx = await _fixture.BuildAsync(
            builder =>
                WardenAndMember(builder)
                    .Clothing(clothing =>
                        clothing
                            .AddClothingArticle("old", "Alte Mütze", archivedAt: archivedAt)
                            .AddClothingArticle(
                                "uniform",
                                "Gardeuniform",
                                kind: ClothingArticleKind.Loan,
                                category: ClothingCategory.Uniform,
                                silhouette: ClothingSilhouette.UniformJacket,
                                groupAliases: [Guard, Council]
                            )
                            .AddClothingVariant("uniform-38", "uniform", "Rot", "38")
                            .AddClothingVariant(
                                "uniform-40",
                                "uniform",
                                "Rot",
                                "40",
                                isActive: false
                            )
                    )
                    .Clothing(clothing => HoodieInBlackAndRed(clothing)),
            ct
        );
        var client = await ctx.Identity.ClientForAsync(Warden, ct);

        var (response, result) = await client.GETAsync<
            GetManagedClothingArticles,
            GetManagedClothingArticlesResponse
        >();

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(
            ["Gardeuniform", "Vereinshoodie", "Alte Mütze"],
            result.Articles.Select(article => article.Name)
        );
        var uniform = result.Articles[0];
        Assert.Equal(
            (ClothingArticleKind.Loan, 0, ClothingAudience.Groups, 2, 1),
            (
                uniform.Kind,
                uniform.BasePriceCents,
                uniform.Audience,
                uniform.VariantCount,
                uniform.ActiveVariantCount
            )
        );
        Assert.Equal(["Elferrat", "Garde"], uniform.Groups.Select(group => group.Name));
        Assert.Null(uniform.FrontPhoto);
        Assert.Equal(archivedAt, result.Articles[2].ArchivedAt);
    }

    [Fact]
    public async Task Should_FlagOnlyTheArticlesWhoseGroupsAreAllArchived_When_TheWardenOpensTheList()
    {
        var ct = TestContext.Current.CancellationToken;
        var archivedOn = DateOnly.FromDateTime(_fixture.TimeProvider.GetUtcNow().UtcDateTime);
        var ctx = await _fixture.BuildAsync(
            builder =>
                WardenAndMember(builder)
                    .Groups(groups =>
                        groups
                            .AddGroup("old-guard", "Alte Garde", archivedOn: archivedOn)
                            .AddGroup("old-council", "Alter Elferrat", archivedOn: archivedOn)
                    )
                    .Clothing(clothing =>
                        clothing
                            .AddClothingArticle(
                                "orphan",
                                "Alte Uniform",
                                groupAliases: ["old-guard", "old-council"]
                            )
                            .AddClothingArticle(
                                "shared",
                                "Gardejacke",
                                groupAliases: ["old-guard", Guard]
                            )
                            .AddClothingArticle("everyone", "Vereinsschal")
                    ),
            ct
        );
        var client = await ctx.Identity.ClientForAsync(Warden, ct);

        var (_, result) = await client.GETAsync<
            GetManagedClothingArticles,
            GetManagedClothingArticlesResponse
        >();

        Assert.Equal(
            [("Alte Uniform", true), ("Gardejacke", false), ("Vereinsschal", false)],
            result.Articles.Select(article => (article.Name, article.AudienceGone))
        );
    }
}
