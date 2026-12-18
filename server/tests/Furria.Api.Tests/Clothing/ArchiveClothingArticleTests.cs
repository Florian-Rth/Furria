using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;

namespace Furria.Api.Tests.Clothing;

public sealed class ArchiveClothingArticleTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public ArchiveClothingArticleTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_ArchiveTheArticleNow_When_TheWardenTakesItOutOfTheStore()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder => WardenAndMember(builder).Clothing(clothing => HoodieInBlackAndRed(clothing)),
            ct
        );
        var articleId = ctx.Clothing.Articles.IdOf(Hoodie);

        var response = await ArchiveAsync(ctx, articleId, ct);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx
            .Expected.ClothingArticle(articleId)
            .ToBeArchivedAt(_fixture.TimeProvider.GetUtcNow())
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_TheArticleIsAlreadyArchived()
    {
        var ct = TestContext.Current.CancellationToken;
        var archivedAt = _fixture.TimeProvider.GetUtcNow().AddDays(-3);
        var ctx = await _fixture.BuildAsync(
            builder =>
                WardenAndMember(builder)
                    .Clothing(clothing =>
                        clothing.AddClothingArticle(Hoodie, "Vereinshoodie", archivedAt: archivedAt)
                    ),
            ct
        );
        var articleId = ctx.Clothing.Articles.IdOf(Hoodie);

        var response = await ArchiveAsync(ctx, articleId, ct);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        await ctx.Expected.ClothingArticle(articleId).ToBeArchivedAt(archivedAt).AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_TheArticleStillHasOpenLines()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder =>
                WardenAndMember(builder)
                    .Clothing(clothing =>
                        HoodieInBlackAndRed(clothing)
                            .AddClothingOrder("order", Member, _fixture.TimeProvider.GetUtcNow())
                            .AddClothingOrderLine(
                                "line",
                                "order",
                                HoodieRedM,
                                supply: ClothingSupply.Waiting
                            )
                    ),
            ct
        );
        var articleId = ctx.Clothing.Articles.IdOf(Hoodie);

        var response = await ArchiveAsync(ctx, articleId, ct);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        await ctx.Expected.ClothingArticle(articleId).ToBeLive().AssertAsync(ct);
    }

    [Theory]
    [InlineData(ClothingBatchState.Open)]
    [InlineData(ClothingBatchState.Ordered)]
    public async Task Should_ReturnConflict_When_TheArticleIsInARunningBatch(
        ClothingBatchState state
    )
    {
        var ct = TestContext.Current.CancellationToken;
        var deadline = _fixture
            .TimeProvider.GetUtcNow()
            .AddDays(state == ClothingBatchState.Open ? 3 : -1);
        var ctx = await _fixture.BuildAsync(
            builder =>
                WardenAndMember(builder)
                    .Clothing(clothing =>
                        HoodieInBlackAndRed(clothing)
                            .AddClothingBatch(
                                "batch",
                                "Winterbestellung",
                                deadline,
                                [Hoodie],
                                state
                            )
                    ),
            ct
        );
        var articleId = ctx.Clothing.Articles.IdOf(Hoodie);

        var response = await ArchiveAsync(ctx, articleId, ct);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        await ctx.Expected.ClothingArticle(articleId).ToBeLive().AssertAsync(ct);
    }

    private static async Task<HttpResponseMessage> ArchiveAsync(
        SeededContext ctx,
        int articleId,
        CancellationToken ct
    )
    {
        var client = await ctx.Identity.ClientForAsync(Warden, ct);
        return await client.POSTAsync<ArchiveClothingArticle, ArchiveClothingArticleRequest>(
            new() { ClothingArticleId = articleId }
        );
    }
}
