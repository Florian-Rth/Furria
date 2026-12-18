using System.Net;
using Furria.Core.Clothing;
using Furria.Core.Media;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;

namespace Furria.Api.Tests.Clothing;

public sealed class ClothingArticlePhotoUploadTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public ClothingArticlePhotoUploadTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_ReplaceOnlyThatSide_When_TheWardenUploadsANewFrontPhoto()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder => WardenAndMember(builder).Clothing(clothing => HoodieInBlackAndRed(clothing)),
            ct
        );
        var client = await ctx.Identity.ClientForAsync(Warden, ct);
        var articleId = ctx.Clothing.Articles.IdOf(Hoodie);
        var formerFrontId = await ClothingPhotoSteps.UploadAsync(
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

        var frontId = await ClothingPhotoSteps.UploadAsync(
            client,
            articleId,
            ClothingPhotoSide.Front,
            ct
        );

        await ctx
            .Expected.ClothingArticle(articleId)
            .ToShowPhotos(frontId, backId)
            .MediaItem(formerFrontId)
            .ToBeGone()
            .MediaItem(frontId)
            .ToBeOwnedBy(MediaOwner.ClothingArticlePhoto(articleId, ClothingPhotoSide.Front))
            .MediaItem(backId)
            .ToBeOwnedBy(MediaOwner.ClothingArticlePhoto(articleId, ClothingPhotoSide.Back))
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_RefuseTheUpload_When_AMemberWithoutTheWardensRightTriesIt()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder => WardenAndMember(builder).Clothing(clothing => HoodieInBlackAndRed(clothing)),
            ct
        );
        var client = await ctx.Identity.ClientForAsync(Member, ct);

        var response = await ClothingPhotoSteps.CreateAsync(
            client,
            ctx.Clothing.Articles.IdOf(Hoodie),
            ClothingPhotoSide.Front,
            ct
        );

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task Should_RefuseTheUpload_When_TheArticleIsArchived()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder =>
                WardenAndMember(builder)
                    .Clothing(clothing =>
                        clothing.AddClothingArticle(
                            Hoodie,
                            "Vereinshoodie",
                            archivedAt: _fixture.TimeProvider.GetUtcNow().AddDays(-1)
                        )
                    ),
            ct
        );
        var client = await ctx.Identity.ClientForAsync(Warden, ct);

        var response = await ClothingPhotoSteps.CreateAsync(
            client,
            ctx.Clothing.Articles.IdOf(Hoodie),
            ClothingPhotoSide.Back,
            ct
        );

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
    }
}
