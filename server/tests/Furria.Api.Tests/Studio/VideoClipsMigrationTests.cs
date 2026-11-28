using Furria.Tests.Common;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.RunningOrders.RunningOrderSeeds;
using static Furria.Api.Tests.Studio.StudioSeeds;
using static Furria.Api.Tests.Studio.StudioSteps;

namespace Furria.Api.Tests.Studio;

[SeedsAliases]
public sealed class VideoClipsMigrationTests : IClassFixture<ApiTestFixture>
{
    private const string BeforeTheLatestFilmedVideoWins = "20261128190749_ActAudioFindsTheBarsOne";

    private readonly ApiTestFixture _fixture;

    public VideoClipsMigrationTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_KeepOneWholeVideoPerFile_When_AVideoWasSplitIntoClips()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(GardeWithDancers(_fixture.Today), ct);
        var actId = await GardetanzAsync(ctx, ct);
        var admin = await ctx.Identity.ClientForAsync(GardeAdmin, ct);
        await SongOfAsync(_fixture, admin, actId, 120, ct);
        var videoId = await VideoOfAsync(_fixture, admin, actId, 70, ct);
        await PlaceVideoAsync(admin, actId, videoId, 5);
        await _fixture.MigrateDatabaseToAsync(BeforeTheLatestFilmedVideoWins, ct);
        await _fixture.SplitVideoOnOldSchemaDirectlyAsync(videoId, 30, ct);

        await _fixture.RunDatabaseMigratorAsync(ct);

        Assert.Equal(
            [(videoId, (double?)5, (DateTimeOffset?)null)],
            (await StudioOfAsync(admin, actId)).Studio!.Videos.Select(video =>
                (video.VideoId, video.StartSeconds, video.PreferredAt)
            )
        );
    }

    [Fact]
    public async Task Should_KeepThePlacedClip_When_OnlyALaterClipOfTheFileWasPlaced()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(GardeWithDancers(_fixture.Today), ct);
        var actId = await GardetanzAsync(ctx, ct);
        var admin = await ctx.Identity.ClientForAsync(GardeAdmin, ct);
        await SongOfAsync(_fixture, admin, actId, 120, ct);
        var videoId = await VideoOfAsync(_fixture, admin, actId, 70, ct);
        await PlaceVideoAsync(admin, actId, videoId, 5);
        await _fixture.MigrateDatabaseToAsync(BeforeTheLatestFilmedVideoWins, ct);
        var tailId = await _fixture.SplitVideoOnOldSchemaDirectlyAsync(videoId, 30, ct);
        await _fixture.UnplaceVideoOnOldSchemaDirectlyAsync(videoId, ct);

        await _fixture.RunDatabaseMigratorAsync(ct);

        Assert.Equal(
            [(tailId, (double?)5)],
            (await StudioOfAsync(admin, actId)).Studio!.Videos.Select(video =>
                (video.VideoId, video.StartSeconds)
            )
        );
    }
}
