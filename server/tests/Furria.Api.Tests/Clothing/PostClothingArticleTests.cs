using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;

namespace Furria.Api.Tests.Clothing;

public sealed class PostClothingArticleTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public PostClothingArticleTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_AddTheArticleBehindTheOthersForItsGroups_When_TheWardenCreatesIt()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder => WardenAndMember(builder).Clothing(clothing => HoodieInBlackAndRed(clothing)),
            ct
        );

        var (response, result) = await PostAsync(
            ctx,
            ArticleFor(ctx.Groups.Groups.IdOf(Guard)) with
            {
                Name = "  Gardejacke  ",
            },
            ct
        );

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        await ctx
            .Expected.ClothingArticle(result.ClothingArticleId)
            .ToRead(
                "Gardejacke",
                ClothingArticleKind.Sale,
                ClothingCategory.Jackets,
                59_00,
                ClothingSilhouette.Softshell,
                true
            )
            .ClothingArticle(result.ClothingArticleId)
            .ToBeShownTo(ClothingAudience.Groups, ctx.Groups.Groups.IdOf(Guard))
            .ClothingArticle(result.ClothingArticleId)
            .ToBeSortedAt(2)
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnBadRequest_When_ALoanIsGivenAPrice()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);

        var (response, _) = await PostAsync(
            ctx,
            ArticleFor() with
            {
                Kind = ClothingArticleKind.Loan,
                Audience = ClothingAudience.AllMembers,
            },
            ct
        );

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnBadRequest_When_AGroupOnlyArticleNamesNoGroup()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);

        var (response, _) = await PostAsync(ctx, ArticleFor(), ct);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnNotFound_When_AGroupIsUnknown()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);

        var (response, _) = await PostAsync(ctx, ArticleFor(int.MaxValue), ct);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_AGroupIsArchived()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder =>
                WardenAndMember(builder)
                    .Groups(groups =>
                        groups.AddGroup("alt", "Alte Garde", archivedOn: new DateOnly(2020, 1, 1))
                    ),
            ct
        );

        var (response, _) = await PostAsync(ctx, ArticleFor(ctx.Groups.Groups.IdOf("alt")), ct);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
    }

    private static PostClothingArticleRequest ArticleFor(params int[] groupIds) =>
        new()
        {
            Name = "Gardejacke",
            Kind = ClothingArticleKind.Sale,
            Category = ClothingCategory.Jackets,
            BasePriceCents = 59_00,
            Silhouette = ClothingSilhouette.Softshell,
            IsPersonalisable = true,
            Audience = ClothingAudience.Groups,
            GroupIds = groupIds,
        };

    private static async Task<(HttpResponseMessage, PostClothingArticleResponse)> PostAsync(
        SeededContext ctx,
        PostClothingArticleRequest request,
        CancellationToken ct
    )
    {
        var client = await ctx.Identity.ClientForAsync(Warden, ct);
        var (response, result) = await client.POSTAsync<
            PostClothingArticle,
            PostClothingArticleRequest,
            PostClothingArticleResponse
        >(request);
        return (response, result);
    }
}
