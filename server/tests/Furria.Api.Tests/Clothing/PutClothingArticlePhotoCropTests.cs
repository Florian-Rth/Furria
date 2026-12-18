using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Core.Media;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;

namespace Furria.Api.Tests.Clothing;

public sealed class PutClothingArticlePhotoCropTests : IClassFixture<ApiTestFixture>
{
    private static readonly PictureCrop NewCut = new(0.1, 0.2, 0.6, 0.5);

    private readonly ApiTestFixture _fixture;

    public PutClothingArticlePhotoCropTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_RenderTheBackPhotoAnewInTheNewCut_When_TheWardenRecropsIt()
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
        var backId = await ClothingPhotoSteps.RenderedAsync(
            _fixture,
            client,
            articleId,
            ClothingPhotoSide.Back,
            ct
        );

        var response = await client.PUTAsync<
            PutClothingArticlePhotoCrop,
            PutClothingArticlePhotoCropRequest
        >(
            new()
            {
                ClothingArticleId = articleId,
                Side = ClothingPhotoSide.Back,
                Left = NewCut.Left,
                Top = NewCut.Top,
                Width = NewCut.Width,
                Height = NewCut.Height,
            }
        );

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx
            .Expected.MediaItem(backId)
            .ToBeCroppedTo(NewCut)
            .MediaItem(backId)
            .ToAwaitItsRenditions(MediaKind.Photo, "image/jpeg")
            .ClothingArticle(articleId)
            .ToShowPhotos(frontId, backId)
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnNotFound_When_TheSideHasNoPhoto()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder => WardenAndMember(builder).Clothing(clothing => HoodieInBlackAndRed(clothing)),
            ct
        );
        var client = await ctx.Identity.ClientForAsync(Warden, ct);

        var response = await client.PUTAsync<
            PutClothingArticlePhotoCrop,
            PutClothingArticlePhotoCropRequest
        >(
            new()
            {
                ClothingArticleId = ctx.Clothing.Articles.IdOf(Hoodie),
                Side = ClothingPhotoSide.Front,
                Left = NewCut.Left,
                Top = NewCut.Top,
                Width = NewCut.Width,
                Height = NewCut.Height,
            }
        );

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_TheArticleIsArchived()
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
        await client.POSTAsync<ArchiveClothingArticle, ArchiveClothingArticleRequest>(
            new() { ClothingArticleId = articleId }
        );

        var response = await client.PUTAsync<
            PutClothingArticlePhotoCrop,
            PutClothingArticlePhotoCropRequest
        >(
            new()
            {
                ClothingArticleId = articleId,
                Side = ClothingPhotoSide.Front,
                Left = NewCut.Left,
                Top = NewCut.Top,
                Width = NewCut.Width,
                Height = NewCut.Height,
            }
        );

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        await ctx.Expected.ClothingArticle(articleId).ToShowPhotos(frontId, null).AssertAsync(ct);
    }
}
