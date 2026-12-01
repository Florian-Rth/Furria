using System.Net;
using Furria.Api.Endpoints.Acts;
using Furria.Tests.Common;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.RunningOrders.RunningOrderSeeds;
using static Furria.Api.Tests.Studio.StudioSeeds;
using static Furria.Api.Tests.Studio.StudioSteps;

namespace Furria.Api.Tests.Studio;

[SeedsAliases]
public sealed class DeleteActVideoRemovalByIdTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public DeleteActVideoRemovalByIdTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    private async Task<(HttpClient Admin, int ActId)> DanceAsync(CancellationToken ct)
    {
        var ctx = await _fixture.BuildAsync(GardeWithDancers(_fixture.Today), ct);
        var actId = await GardetanzAsync(ctx, ct);
        var admin = await ctx.Identity.ClientForAsync(GardeAdmin, ct);
        await SongOfAsync(_fixture, admin, actId, 60, ct);
        await SongOfAsync(_fixture, admin, actId, 60, ct);

        return (admin, actId);
    }

    [Fact]
    public async Task Should_BringTheVideoBackAsItWas_When_TheRemovalIsUndone()
    {
        var ct = TestContext.Current.CancellationToken;
        var (admin, actId) = await DanceAsync(ct);
        var videoId = await VideoOfAsync(_fixture, admin, actId, 20, ct);
        await PlaceVideoAsync(admin, actId, videoId, 62);
        await NameVideoAsync(admin, actId, videoId, "Probe am Freitag");
        await PreferVideoAsync(admin, actId, videoId);
        await _fixture.FlagVideoForCheckAsync(videoId, ct);
        var before = KeptOf(await VideoInStudioAsync(admin, actId, videoId));
        var (_, removalId) = await RemoveVideoAsync(admin, actId, videoId);

        var response = await UndoVideoRemovalAsync(admin, actId, removalId);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        Assert.Equal(before, KeptOf(await VideoInStudioAsync(admin, actId, videoId)));
    }

    [Fact]
    public async Task Should_FindNothingToUndo_When_ALaterRemovalTookItsPlace()
    {
        var ct = TestContext.Current.CancellationToken;
        var (admin, actId) = await DanceAsync(ct);
        var earlier = await VideoOfAsync(_fixture, admin, actId, 20, ct);
        var later = await VideoOfAsync(_fixture, admin, actId, 20, ct);
        var (_, earlierRemoval) = await RemoveVideoAsync(admin, actId, earlier);
        await RemoveVideoAsync(admin, actId, later);

        var response = await UndoVideoRemovalAsync(admin, actId, earlierRemoval);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    private static object KeptOf(StudioVideoDto video) =>
        (
            video.VideoId,
            video.MediaItemId,
            video.Name,
            video.StartSeconds,
            video.Placement,
            video.PreferredAt,
            video.NeedsCheck
        );
}
