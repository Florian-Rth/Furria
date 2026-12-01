using System.Net;
using Furria.Tests.Common;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.RunningOrders.RunningOrderSeeds;
using static Furria.Api.Tests.Studio.StudioSeeds;
using static Furria.Api.Tests.Studio.StudioSteps;

namespace Furria.Api.Tests.Studio;

[SeedsAliases]
public sealed class RestoreActChoreographyVersionTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public RestoreActChoreographyVersionTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_LeaveOutTracksOfRemovedSpots_When_AnOlderVersionIsRestored()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(GardeWithDancers(_fixture.Today), ct);
        var actId = await GardetanzAsync(ctx, ct);
        var admin = await ctx.Identity.ClientForAsync(GardeAdmin, ct);
        var march = await UploadSongAsync(admin, actId, ct);
        var kept = await AddSpotAsync(admin, actId);
        var removed = await AddSpotAsync(admin, actId);
        var (_, first) = await SaveChoreographyAsync(
            admin,
            actId,
            null,
            [StandingTrack(kept, march, 0, 1), StandingTrack(removed, march, 1, 1)]
        );
        await _fixture.RemoveSpotDirectlyAsync(removed, ct);

        var (response, _) = await RestoreAsync(admin, actId, first);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var choreography = (await StudioOfAsync(admin, actId)).Studio!.Choreography!;
        Assert.Equal(kept, Assert.Single(choreography.Tracks).SpotId);
    }
}
