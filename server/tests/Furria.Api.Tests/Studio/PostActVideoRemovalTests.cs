using System.Net;
using Furria.Tests.Common;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.RunningOrders.RunningOrderSeeds;
using static Furria.Api.Tests.Studio.StudioSeeds;
using static Furria.Api.Tests.Studio.StudioSteps;

namespace Furria.Api.Tests.Studio;

[SeedsAliases]
public sealed class PostActVideoRemovalTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public PostActVideoRemovalTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    private async Task<(HttpClient Admin, int ActId)> DanceAsync(CancellationToken ct)
    {
        var ctx = await _fixture.BuildAsync(GardeWithDancers(_fixture.Today), ct);
        var actId = await GardetanzAsync(ctx, ct);
        var admin = await ctx.Identity.ClientForAsync(GardeAdmin, ct);
        await SongOfAsync(_fixture, admin, actId, 60, ct);

        return (admin, actId);
    }

    [Fact]
    public async Task Should_TakeTheVideoOutButKeepItsFile_When_AnEditorRemovesIt()
    {
        var ct = TestContext.Current.CancellationToken;
        var (admin, actId) = await DanceAsync(ct);
        var mediaItemId = await UploadVideoAsync(admin, actId, ct);
        await _fixture.RenderSongDirectlyAsync(mediaItemId, 20, ct);
        var videoId = await AddVideoAsync(admin, actId, mediaItemId);

        var (response, removalId) = await RemoveVideoAsync(admin, actId, videoId);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.True(removalId > 0);
        Assert.Empty((await StudioOfAsync(admin, actId)).Studio!.Videos);
        Assert.True(await _fixture.MediaItemExistsAsync(mediaItemId, ct));
    }

    [Fact]
    public async Task Should_DeleteTheEarlierFile_When_AnotherVideoIsRemoved()
    {
        var ct = TestContext.Current.CancellationToken;
        var (admin, actId) = await DanceAsync(ct);
        var earlierFile = await UploadVideoAsync(admin, actId, ct);
        await _fixture.RenderSongDirectlyAsync(earlierFile, 20, ct);
        var earlier = await AddVideoAsync(admin, actId, earlierFile);
        var later = await VideoOfAsync(_fixture, admin, actId, 20, ct);
        await RemoveVideoAsync(admin, actId, earlier);

        await RemoveVideoAsync(admin, actId, later);

        Assert.False(await _fixture.MediaItemExistsAsync(earlierFile, ct));
    }

    [Fact]
    public async Task Should_FindNothingToRemove_When_TheVideoIsAlreadyRemoved()
    {
        var ct = TestContext.Current.CancellationToken;
        var (admin, actId) = await DanceAsync(ct);
        var videoId = await VideoOfAsync(_fixture, admin, actId, 20, ct);
        await RemoveVideoAsync(admin, actId, videoId);

        var (response, _) = await RemoveVideoAsync(admin, actId, videoId);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }
}
