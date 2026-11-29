using Furria.Core.Studio;
using Furria.Tests.Common;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.RunningOrders.RunningOrderSeeds;
using static Furria.Api.Tests.Studio.StudioSeeds;
using static Furria.Api.Tests.Studio.StudioSteps;

namespace Furria.Api.Tests.Studio;

[SeedsAliases]
public sealed class PutActVideoStartTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public PutActVideoStartTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    private async Task<(HttpClient Admin, int ActId)> MusicAsync(CancellationToken ct)
    {
        var ctx = await _fixture.BuildAsync(GardeWithDancers(_fixture.Today), ct);
        var actId = await GardetanzAsync(ctx, ct);
        var admin = await ctx.Identity.ClientForAsync(GardeAdmin, ct);
        await SongOfAsync(_fixture, admin, actId, 60, ct);
        await SongOfAsync(_fixture, admin, actId, 60, ct);

        return (admin, actId);
    }

    [Fact]
    public async Task Should_PlayTheWholeVideoFromThatMoment_When_AnEditorPlacesIt()
    {
        var ct = TestContext.Current.CancellationToken;
        var (admin, actId) = await MusicAsync(ct);
        var videoId = await VideoOfAsync(_fixture, admin, actId, 50, ct);

        await PlaceVideoAsync(admin, actId, videoId, 62);

        var video = await VideoInStudioAsync(admin, actId, videoId);
        Assert.Equal(
            ((double?)62, VideoPlacement.OnTimeline),
            (video.StartSeconds, video.Placement)
        );
    }

    [Fact]
    public async Task Should_CountAsChecked_When_AnEditorPlacesAVideoThatNeededACheck()
    {
        var ct = TestContext.Current.CancellationToken;
        var (admin, actId) = await MusicAsync(ct);
        var videoId = await VideoOfAsync(_fixture, admin, actId, 50, ct);
        await PlaceVideoAsync(admin, actId, videoId, 62);
        await _fixture.FlagVideoForCheckAsync(videoId, ct);

        await PlaceVideoAsync(admin, actId, videoId, 62);

        Assert.False((await VideoInStudioAsync(admin, actId, videoId)).NeedsCheck);
    }
}
