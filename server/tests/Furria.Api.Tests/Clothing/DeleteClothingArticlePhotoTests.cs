using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Core.Media;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;

namespace Furria.Api.Tests.Clothing;

public sealed class DeleteClothingArticlePhotoTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public DeleteClothingArticlePhotoTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_TakeOnlyTheFrontPhotoAndItsFilesAway_When_TheWardenRemovesIt()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder => WardenAndMember(builder).Clothing(clothing => HoodieInBlackAndRed(clothing)),
            ct
        );
        var client = await ctx.Identity.ClientForAsync(Warden, ct);
        var articleId = ctx.Clothing.Articles.IdOf(Hoodie);
        var frontId = await ClothingPhotoSteps.RenderedAsync(
            _fixture,
            client,
            articleId,
            ClothingPhotoSide.Front,
            ct
        );
        var backId = await ClothingPhotoSteps.UploadAsync(
            client,
            articleId,
            ClothingPhotoSide.Back,
            ct
        );
        var original = await _fixture.MediaFileOfAsync(frontId, MediaRendition.Original, ct);

        var response = await client.DELETEAsync<
            DeleteClothingArticlePhoto,
            DeleteClothingArticlePhotoRequest
        >(new() { ClothingArticleId = articleId, Side = ClothingPhotoSide.Front });

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx
            .Expected.MediaItem(frontId)
            .ToBeGone()
            .ClothingArticle(articleId)
            .ToShowPhotos(null, backId)
            .AssertAsync(ct);
        await _fixture.MediaFilesReapedAsync(ct);
        Assert.False(File.Exists(original));
    }

    [Fact]
    public async Task Should_ReturnConflictAndKeepThePhoto_When_TheArticleIsArchived()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder => WardenAndMember(builder).Clothing(clothing => HoodieInBlackAndRed(clothing)),
            ct
        );
        var client = await ctx.Identity.ClientForAsync(Warden, ct);
        var articleId = ctx.Clothing.Articles.IdOf(Hoodie);
        var frontId = await ClothingPhotoSteps.UploadAsync(
            client,
            articleId,
            ClothingPhotoSide.Front,
            ct
        );
        await client.POSTAsync<ArchiveClothingArticle, ArchiveClothingArticleRequest>(
            new() { ClothingArticleId = articleId }
        );

        var response = await client.DELETEAsync<
            DeleteClothingArticlePhoto,
            DeleteClothingArticlePhotoRequest
        >(new() { ClothingArticleId = articleId, Side = ClothingPhotoSide.Front });

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        await ctx.Expected.ClothingArticle(articleId).ToShowPhotos(frontId, null).AssertAsync(ct);
    }
}
