using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Acts;
using Furria.Core.RunningOrders;
using Furria.Tests.Common;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.RunningOrders.RunningOrderSeeds;
using static Furria.Api.Tests.RunningOrders.RunningOrderSteps;
using static Furria.Api.Tests.Studio.StudioSeeds;
using static Furria.Api.Tests.Studio.StudioSteps;

namespace Furria.Api.Tests.Studio;

[SeedsAliases]
public sealed class GetActStudioTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public GetActStudioTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_ReturnNotFound_When_TheActsGroupHasNoRehearsalRoom()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(GardeWithDancers(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var actId = await CreateActAsync(
            planner,
            "Elferratstanz",
            ctx.Groups.Groups.IdOf(Elferrat)
        );

        var response = await StudioResponseOfAsync(planner, actId);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Should_KeepTheStudio_When_TheRehearsalRoomIsSwitchedOffAndOnAgain()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(GardeWithDancers(_fixture.Today), ct);
        var actId = await GardetanzAsync(ctx, ct);
        var admin = await ctx.Identity.ClientForAsync(GardeAdmin, ct);
        await SongOfAsync(_fixture, admin, actId, 60, ct);
        await CreateStepAsync(admin, actId, 0, 20);
        await SwitchRehearsalRoomAsync(ctx, on: false, ct);
        var hidden = await StudioResponseOfAsync(admin, actId);
        await SwitchRehearsalRoomAsync(ctx, on: true, ct);

        var studio = await StudioOfAsync(admin, actId);

        Assert.Equal(HttpStatusCode.NotFound, hidden.StatusCode);
        Assert.Single(studio.Studio!.Steps);
        Assert.True(studio.Act.HasRehearsalRoom);
    }

    [Fact]
    public async Task Should_ReturnNotFound_When_TheGroupMovedToAKindWithoutRehearsalRoom()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder =>
            {
                GardeWithDancers(_fixture.Today)(builder);
                builder.Groups(groups => groups.AddGroupKind("rede", "Büttenrede"));
            },
            ct
        );
        var actId = await GardetanzAsync(ctx, ct);
        var admin = await ctx.Identity.ClientForAsync(GardeAdmin, ct);
        await MoveGroupToKindAsync(
            admin,
            ctx.Groups.Groups.IdOf(Garde),
            ctx.Groups.GroupKinds.IdOf("rede")
        );

        var response = await StudioResponseOfAsync(admin, actId);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Should_LetTheGroupAdminEditEverything_When_TheyOpenTheirGroupsAct()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(GardeWithDancers(_fixture.Today), ct);
        var actId = await GardetanzAsync(ctx, ct);
        var admin = await ctx.Identity.ClientForAsync(GardeAdmin, ct);

        var studio = await StudioOfAsync(admin, actId);

        Assert.Equal(
            (false, true, true, true),
            (
                studio.Viewer.InCast,
                studio.Viewer.CanEditSettings,
                studio.Viewer.CanEditStudio,
                studio.Viewer.CanGrantCoEditors
            )
        );
        Assert.NotNull(studio.Studio);
    }

    [Fact]
    public async Task Should_LetACoEditorEditTheStudio_When_TheGroupAdminGrantedIt()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(GardeWithDancers(_fixture.Today), ct);
        var actId = await GardetanzAsync(ctx, ct);
        var admin = await ctx.Identity.ClientForAsync(GardeAdmin, ct);
        await GrantCoEditorAsync(admin, actId, ctx.Identity.People.IdOf(Anna));
        var anna = await ctx.Identity.ClientForAsync(Anna, ct);

        var studio = await StudioOfAsync(anna, actId);

        Assert.Equal(
            (true, false, true, false),
            (
                studio.Viewer.InCast,
                studio.Viewer.CanEditSettings,
                studio.Viewer.CanEditStudio,
                studio.Viewer.CanGrantCoEditors
            )
        );
        Assert.Equal(["Anna"], studio.CoEditors.Select(person => person.FirstName));
    }

    [Fact]
    public async Task Should_NameTheGroupsLeads_When_ACastMemberReadsTheStudio()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(GardeWithDancers(_fixture.Today), ct);
        var actId = await GardetanzAsync(ctx, ct);
        var anna = await ctx.Identity.ClientForAsync(Anna, ct);

        var studio = await StudioOfAsync(anna, actId);

        Assert.Equal([ctx.Identity.People.IdOf(GardeAdmin)], studio.GroupLeadIds);
    }

    [Fact]
    public async Task Should_Forbid_When_TheViewerHasNoTieToTheAct()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(GardeWithDancers(_fixture.Today), ct);
        var actId = await GardetanzAsync(ctx, ct);
        var clara = await ctx.Identity.ClientForAsync(Clara, ct);

        var (response, _) = await clara.GETAsync<
            GetActStudio,
            GetActStudioRequest,
            GetActStudioResponse
        >(new() { ActId = actId });

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task Should_LetThemEditEverything_When_TheViewerMayEditEveryGroupsDances()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(GardeWithDanceEditor(_fixture.Today), ct);
        var actId = await GardetanzAsync(ctx, ct);
        var clara = await ctx.Identity.ClientForAsync(Clara, ct);

        var studio = await StudioOfAsync(clara, actId);

        Assert.Equal(
            (false, true, true, true),
            (
                studio.Viewer.InCast,
                studio.Viewer.CanEditSettings,
                studio.Viewer.CanEditStudio,
                studio.Viewer.CanGrantCoEditors
            )
        );
        Assert.NotNull(studio.Studio);
    }

    [Fact]
    public async Task Should_OfferOnlyTheSettingsToRestoreIt_When_TheActIsArchived()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(GardeWithDancers(_fixture.Today), ct);
        var actId = await GardetanzAsync(ctx, ct);
        var admin = await ctx.Identity.ClientForAsync(GardeAdmin, ct);
        await admin.PUTAsync<PutActArchived, PutActArchivedRequest>(
            new() { ActId = actId, Archived = true }
        );

        var studio = await StudioOfAsync(admin, actId);

        Assert.Equal(
            (true, false, false),
            (
                studio.Viewer.CanEditSettings,
                studio.Viewer.CanEditStudio,
                studio.Viewer.CanGrantCoEditors
            )
        );
        Assert.NotNull(studio.Studio);
    }

    [Fact]
    public async Task Should_EndTheCoEditing_When_TheCoEditorLeavesTheGroup()
    {
        var ct = TestContext.Current.CancellationToken;
        SeededContext? ctx = null;
        var actId = 0;
        await _fixture.AtInstantAsync(
            InTheRunningSession,
            async () =>
            {
                ctx = await _fixture.BuildAsync(GardeWithDancers(_fixture.Today), ct);
                actId = await GardetanzAsync(ctx, ct);
                var admin = await ctx.Identity.ClientForAsync(GardeAdmin, ct);
                await GrantCoEditorAsync(admin, actId, ctx.Identity.People.IdOf(Ben));
            }
        );

        await _fixture.AtInstantAsync(
            InTheRunningSession.AddDays(GalaInDays),
            async () =>
            {
                var seeded = ctx!;
                var admin = await seeded.Identity.SignInAgainAsync(GardeAdmin, ct);
                var ben = await seeded.Identity.SignInAgainAsync(Ben, ct);

                var studio = await StudioOfAsync(admin, actId);
                var (response, _) = await ben.GETAsync<
                    GetActStudio,
                    GetActStudioRequest,
                    GetActStudioResponse
                >(new() { ActId = actId });

                Assert.Empty(studio.CoEditors);
                Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
            }
        );
    }

    [Fact]
    public async Task Should_ShowTheSpotOpen_When_ItsHolderLeftTheGroup()
    {
        var ct = TestContext.Current.CancellationToken;
        SeededContext? ctx = null;
        var actId = 0;
        var spotId = 0;
        await _fixture.AtInstantAsync(
            InTheRunningSession,
            async () =>
            {
                ctx = await _fixture.BuildAsync(GardeWithDancers(_fixture.Today), ct);
                actId = await GardetanzAsync(ctx, ct);
                var admin = await ctx.Identity.ClientForAsync(GardeAdmin, ct);
                spotId = await AddSpotAsync(admin, actId);
                var assigned = await AssignSpotAsync(
                    admin,
                    actId,
                    spotId,
                    ctx.Identity.People.IdOf(Ben)
                );
                assigned.EnsureSuccessStatusCode();
            }
        );

        await _fixture.AtInstantAsync(
            InTheRunningSession.AddDays(GalaInDays),
            async () =>
            {
                var admin = await ctx!.Identity.SignInAgainAsync(GardeAdmin, ct);

                var studio = await StudioOfAsync(admin, actId);

                var spot = Assert.Single(studio.Studio!.Spots);
                Assert.Equal((spotId, (int?)null), (spot.SpotId, spot.Person?.PersonId));
            }
        );
    }

    [Fact]
    public async Task Should_TellWhereInItsFileEachStepLies_When_ItsMusicWasCutAway()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(GardeWithDancers(_fixture.Today), ct);
        var actId = await GardetanzAsync(ctx, ct);
        var admin = await ctx.Identity.ClientForAsync(GardeAdmin, ct);
        var mediaItemId = await SongOfAsync(_fixture, admin, actId, 180, ct);
        await StepsBetweenAsync(admin, actId, 30, 90);
        var songId = (await StudioOfAsync(admin, actId)).Studio!.Songs[0].SongId;
        await CutSongAsync(admin, actId, songId, 0, 60);

        var steps = (await StudioOfAsync(admin, actId)).Studio!.Steps;

        Assert.Equal(
            [
                (mediaItemId, 0.0, mediaItemId, 30.0),
                (mediaItemId, 30.0, mediaItemId, 90.0),
                (mediaItemId, 90.0, mediaItemId, 180.0),
            ],
            steps
                .OrderBy(step => step.StartAnchor.Seconds)
                .Select(step =>
                    (
                        step.StartAnchor.SourceMediaItemId,
                        step.StartAnchor.Seconds,
                        step.EndAnchor.SourceMediaItemId,
                        step.EndAnchor.Seconds
                    )
                )
        );
    }

    [Fact]
    public async Task Should_DateEachVideoByItsRecording_When_TheFileKnowsWhenItWasFilmed()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(GardeWithDancers(_fixture.Today), ct);
        var actId = await GardetanzAsync(ctx, ct);
        var admin = await ctx.Identity.ClientForAsync(GardeAdmin, ct);
        var uploadedAt = _fixture.TimeProvider.GetUtcNow();
        var filmedAt = uploadedAt.AddDays(-2);
        var filmed = await VideoOfAsync(_fixture, admin, actId, 70, ct);
        await _fixture.StampVideoRecordingDirectlyAsync(
            (await VideoInStudioAsync(admin, actId, filmed)).MediaItemId,
            filmedAt,
            ct
        );
        var undated = await VideoOfAsync(_fixture, admin, actId, 70, ct);
        var misdated = await VideoOfAsync(_fixture, admin, actId, 70, ct);
        await _fixture.StampVideoRecordingDirectlyAsync(
            (await VideoInStudioAsync(admin, actId, misdated)).MediaItemId,
            uploadedAt.AddHours(2),
            ct
        );

        var videos = (await StudioOfAsync(admin, actId)).Studio!.Videos;

        Assert.Equal(
            [(filmed, filmedAt), (undated, uploadedAt), (misdated, uploadedAt)],
            videos.Select(video => (video.VideoId, video.FilmedAt))
        );
    }

    [Fact]
    public async Task Should_ShowTheAnalysedBeatBesideTheOneSetByHand_When_AnEditorMovedTheOne()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(GardeWithDancers(_fixture.Today), ct);
        var actId = await GardetanzAsync(ctx, ct);
        var admin = await ctx.Identity.ClientForAsync(GardeAdmin, ct);
        var march = await UploadSongAsync(admin, actId, ct);
        await _fixture.RenderSongDirectlyAsync(march, 180, ct);
        await _fixture.AnalyseSongDirectlyAsync(march, 0.5, 120, ct);
        var songId = await AddSongAsync(admin, actId, march);
        await CutSongAsync(admin, actId, songId, (10, 170), (1, 120));

        var song = Assert.Single((await StudioOfAsync(admin, actId)).Studio!.Songs);

        Assert.Equal(
            ((double?)1, (double?)120, (double?)0.5, (double?)120),
            (
                song.FirstBeatSeconds,
                song.TempoBpm,
                song.AnalysedFirstBeatSeconds,
                song.AnalysedTempoBpm
            )
        );
    }
}
