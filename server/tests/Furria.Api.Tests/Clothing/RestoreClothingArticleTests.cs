using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;

namespace Furria.Api.Tests.Clothing;

public sealed class RestoreClothingArticleTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public RestoreClothingArticleTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_BringTheArticleBackIntoTheStore_When_TheWardenRestoresIt()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder =>
                WardenAndMember(builder)
                    .Clothing(clothing =>
                        clothing.AddClothingArticle(
                            Hoodie,
                            "Vereinshoodie",
                            archivedAt: _fixture.TimeProvider.GetUtcNow().AddDays(-3)
                        )
                    ),
            ct
        );
        var articleId = ctx.Clothing.Articles.IdOf(Hoodie);

        var response = await RestoreAsync(ctx, articleId, ct);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx.Expected.ClothingArticle(articleId).ToBeLive().AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_TheArticleIsNotArchived()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder => WardenAndMember(builder).Clothing(clothing => HoodieInBlackAndRed(clothing)),
            ct
        );
        var articleId = ctx.Clothing.Articles.IdOf(Hoodie);

        var response = await RestoreAsync(ctx, articleId, ct);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        await ctx.Expected.ClothingArticle(articleId).ToBeLive().AssertAsync(ct);
    }

    private static async Task<HttpResponseMessage> RestoreAsync(
        SeededContext ctx,
        int articleId,
        CancellationToken ct
    )
    {
        var client = await ctx.Identity.ClientForAsync(Warden, ct);
        return await client.POSTAsync<RestoreClothingArticle, RestoreClothingArticleRequest>(
            new() { ClothingArticleId = articleId }
        );
    }
}
