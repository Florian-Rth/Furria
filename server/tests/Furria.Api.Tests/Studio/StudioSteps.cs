using System.Net;
using System.Net.Http.Json;
using FastEndpoints;
using Furria.Api.Endpoints.Acts;
using Furria.Api.Endpoints.Groups;
using Furria.Api.Tests.Media;
using Furria.Core.Groups;
using Furria.Core.RunningOrders;
using Furria.Core.Studio;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.RunningOrders.RunningOrderSeeds;
using static Furria.Api.Tests.RunningOrders.RunningOrderSteps;

namespace Furria.Api.Tests.Studio;

internal static class StudioSteps
{
    private const int SongLength = 4096;
    private const int VideoLength = 4096;

    internal static async Task<int> GardetanzAsync(
        SeededContext ctx,
        CancellationToken ct,
        string name = "Gardetanz"
    )
    {
        var admin = await ctx.Identity.ClientForAsync(GardeAdmin, ct);

        return await CreateActAsync(admin, name, ctx.Groups.Groups.IdOf(Garde), ActKind.Dance);
    }

    internal static async Task<HttpResponseMessage> StudioResponseOfAsync(
        HttpClient client,
        int actId
    ) =>
        (
            await client.GETAsync<GetActStudio, GetActStudioRequest, GetActStudioResponse>(
                new() { ActId = actId }
            )
        ).Response;

    internal static async Task SwitchRehearsalRoomAsync(
        SeededContext ctx,
        bool on,
        CancellationToken ct
    )
    {
        var manager = await ctx.Identity.ManagingLoginClientAsync(ct);
        var response = await manager.PUTAsync<PutGroupKind, PutGroupKindRequest>(
            new()
            {
                GroupKindId = ctx.Groups.GroupKinds.IdOf(DanceKind),
                Name = "Tanz",
                Tools = on ? [GroupTool.RehearsalRoom] : [],
            }
        );
        response.EnsureSuccessStatusCode();
    }

    internal static async Task MoveGroupToKindAsync(
        HttpClient groupAdmin,
        int groupId,
        int groupKindId
    )
    {
        var response = await groupAdmin.PUTAsync<PutGroupInfo, PutGroupInfoRequest>(
            new()
            {
                GroupId = groupId,
                Description = "",
                IsRecruiting = false,
                GroupKindId = groupKindId,
                FoundedYear = null,
                Tone = null,
                Icon = null,
            }
        );
        response.EnsureSuccessStatusCode();
    }

    internal static async Task<GetActStudioResponse> StudioOfAsync(HttpClient client, int actId)
    {
        var (response, result) = await client.GETAsync<
            GetActStudio,
            GetActStudioRequest,
            GetActStudioResponse
        >(new() { ActId = actId });
        response.EnsureSuccessStatusCode();

        return result;
    }

    internal static async Task GrantCoEditorAsync(HttpClient client, int actId, int personId)
    {
        var response = await client.PUTAsync<PutActCoEditor, PutActCoEditorRequest>(
            new() { ActId = actId, PersonId = personId }
        );
        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
    }

    internal static Task<int> UploadSongAsync(
        HttpClient client,
        int actId,
        CancellationToken ct,
        string fileName = "Gardemarsch.wav"
    ) =>
        TusUploadSteps.UploadAsync(
            client,
            TusUploadSteps.ActOwner(actId),
            fileName,
            MediaSamples.Wav(SongLength),
            SongLength,
            ct
        );

    internal static async Task<int> AddSongAsync(HttpClient client, int actId, int mediaItemId)
    {
        var (response, result) = await client.POSTAsync<
            PostActSong,
            PostActSongRequest,
            PostActSongResponse
        >(new() { ActId = actId, MediaItemId = mediaItemId });
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        return result.SongId;
    }

    internal static Task<HttpResponseMessage> CutSongAsync(
        HttpClient client,
        int actId,
        int songId,
        double startSeconds,
        double endSeconds
    ) => CutSongAsync(client, actId, songId, (startSeconds, endSeconds), (null, null));

    internal static Task<HttpResponseMessage> CutSongAsync(
        HttpClient client,
        int actId,
        int songId,
        (double Start, double End) cut,
        (double? FirstBeatSeconds, double? TempoBpm) beat
    ) =>
        client.PUTAsync<PutActSong, PutActSongRequest>(
            new()
            {
                ActId = actId,
                SongId = songId,
                StartSeconds = cut.Start,
                EndSeconds = cut.End,
                FirstBeatSeconds = beat.FirstBeatSeconds,
                TempoBpm = beat.TempoBpm,
            }
        );

    internal static async Task<(HttpResponseMessage Response, int SongId)> SplitSongAsync(
        HttpClient client,
        int actId,
        int songId,
        double atSeconds
    )
    {
        var (response, result) = await client.POSTAsync<
            PostActSongSplit,
            PostActSongSplitRequest,
            PostActSongSplitResponse
        >(
            new()
            {
                ActId = actId,
                SongId = songId,
                AtSeconds = atSeconds,
            }
        );

        return (response, response.IsSuccessStatusCode ? result.SongId : 0);
    }

    internal static async Task<
        IReadOnlyList<(int MediaItemId, double Start, double End)>
    > SongCutsOfAsync(HttpClient client, int actId) =>
        [
            .. (await StudioOfAsync(client, actId))
                .Studio!.Songs.OrderBy(song => song.Position)
                .ThenBy(song => song.SongId)
                .Select(song => (song.MediaItemId, song.StartSeconds, song.EndSeconds)),
        ];

    internal static async Task<int> AddSpotAsync(HttpClient client, int actId)
    {
        var spots = await SpotsOfAsync(client, actId);
        var response = await HoldSpotsAsync(
            client,
            actId,
            [.. spots.Select(spot => spot.Person?.PersonId), null]
        );
        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);

        return (await SpotsOfAsync(client, actId))[^1].SpotId;
    }

    internal static async Task<HttpResponseMessage> AssignSpotAsync(
        HttpClient client,
        int actId,
        int spotId,
        int? personId
    )
    {
        var spots = await SpotsOfAsync(client, actId);

        return await HoldSpotsAsync(
            client,
            actId,
            [.. spots.Select(spot => HolderAfterAssigning(spot, spotId, personId))]
        );
    }

    private static int? HolderAfterAssigning(StudioSpotDto spot, int spotId, int? personId) =>
        spot.SpotId == spotId ? personId : spot.Person?.PersonId;

    private static async Task<IReadOnlyList<StudioSpotDto>> SpotsOfAsync(
        HttpClient client,
        int actId
    ) => [.. (await StudioOfAsync(client, actId)).Studio!.Spots.OrderBy(spot => spot.Number)];

    internal static Task<HttpResponseMessage> HoldSpotsAsync(
        HttpClient client,
        int actId,
        IReadOnlyList<int?> holderIds
    ) =>
        client.PUTAsync<PutActSpots, PutActSpotsRequest>(
            new() { ActId = actId, HolderIds = holderIds }
        );

    internal static async Task<(HttpResponseMessage Response, int Version)> SaveChoreographyAsync(
        HttpClient client,
        int actId,
        int? baseVersion,
        IReadOnlyList<ChoreographyTrackDataDto> tracks
    )
    {
        var (response, result) = await client.PUTAsync<
            PutActChoreography,
            PutActChoreographyRequest,
            PutActChoreographyResponse
        >(
            new()
            {
                ActId = actId,
                BaseVersion = baseVersion,
                Tracks = tracks,
            }
        );

        return (response, response.IsSuccessStatusCode ? result.Version : 0);
    }

    internal static ChoreographyTrackDataDto StandingTrack(
        int spotId,
        int songMediaItemId,
        double rightMetres,
        double backMetres
    ) =>
        new()
        {
            SpotId = spotId,
            Keyframes =
            [
                new()
                {
                    SourceMediaItemId = songMediaItemId,
                    Seconds = 1,
                    Position = new() { RightMetres = rightMetres, BackMetres = backMetres },
                    Bend = null,
                    Easing = KeyframeEasing.Linear,
                    FacingDegrees = null,
                },
            ],
        };

    internal static async Task<int> AddedSongAsync(
        HttpClient client,
        int actId,
        CancellationToken ct
    ) => await AddSongAsync(client, actId, await UploadSongAsync(client, actId, ct));

    internal static async Task<int> SongOfAsync(
        ApiTestFixture fixture,
        HttpClient client,
        int actId,
        double seconds,
        CancellationToken ct
    )
    {
        var mediaItemId = await UploadSongAsync(client, actId, ct);
        await fixture.RenderSongDirectlyAsync(mediaItemId, seconds, ct);
        await AddSongAsync(client, actId, mediaItemId);

        return mediaItemId;
    }

    internal static Task<HttpResponseMessage> PostStepAsync(
        HttpClient client,
        int actId,
        double startSeconds,
        double endSeconds
    ) =>
        client.POSTAsync<PostActStep, PostActStepRequest>(
            new()
            {
                ActId = actId,
                StartSeconds = startSeconds,
                EndSeconds = endSeconds,
            }
        );

    internal static async Task<int> CreateStepAsync(
        HttpClient client,
        int actId,
        double startSeconds,
        double endSeconds
    )
    {
        var (response, result) = await client.POSTAsync<
            PostActStep,
            PostActStepRequest,
            PostActStepResponse
        >(
            new()
            {
                ActId = actId,
                StartSeconds = startSeconds,
                EndSeconds = endSeconds,
            }
        );
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        return result.StepId;
    }

    internal static async Task<int> SplitAsync(HttpClient client, int actId, double atSeconds)
    {
        var split = (await StepSpansOfAsync(client, actId)).Single(span =>
            span.Start < atSeconds && atSeconds < span.End
        );

        return await CreateStepAsync(client, actId, atSeconds, split.End ?? atSeconds);
    }

    internal static async Task<IReadOnlyList<int>> StepsBetweenAsync(
        HttpClient client,
        int actId,
        params double[] borders
    )
    {
        var lengthSeconds = (await StudioOfAsync(client, actId)).Studio!.Music.LengthSeconds;
        double[] edges = [0, .. borders, lengthSeconds];
        var stepIds = new List<int>();
        foreach (var (start, end) in edges.Zip(edges.Skip(1)))
            stepIds.Add(await CreateStepAsync(client, actId, start, end));

        return stepIds;
    }

    internal static async Task<int> AddPartAsync(
        HttpClient client,
        int actId,
        int firstStepId,
        int lastStepId,
        string name
    )
    {
        var (response, result) = await client.POSTAsync<
            PostActPart,
            PostActPartRequest,
            PostActPartResponse
        >(
            new()
            {
                ActId = actId,
                FirstStepId = firstStepId,
                LastStepId = lastStepId,
                Name = name,
            }
        );
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        return result.PartId;
    }

    internal static async Task<int[][]> PartStepsOfAsync(HttpClient client, int actId) =>
        [
            .. (await StudioOfAsync(client, actId)).Studio!.Parts.Select(part =>
                part.StepIds.ToArray()
            ),
        ];

    internal static async Task<(double? Start, double? End)[]> StepSpansOfAsync(
        HttpClient client,
        int actId
    ) =>
        [
            .. (await StudioOfAsync(client, actId)).Studio!.Steps.Select(step =>
                (step.StartSeconds, step.EndSeconds)
            ),
        ];

    internal static async Task<(bool Start, bool End)[]> StepChecksOfAsync(
        HttpClient client,
        int actId
    ) =>
        [
            .. (await StudioOfAsync(client, actId)).Studio!.Steps.Select(step =>
                (step.StartNeedsCheck, step.EndNeedsCheck)
            ),
        ];

    internal static Task<int> UploadVideoAsync(
        HttpClient client,
        int actId,
        CancellationToken ct,
        string fileName = "Probe.mp4"
    ) =>
        TusUploadSteps.UploadAsync(
            client,
            TusUploadSteps.ActOwner(actId),
            fileName,
            MediaSamples.Mp4(VideoLength),
            VideoLength,
            ct
        );

    internal static async Task<int> AddVideoAsync(HttpClient client, int actId, int mediaItemId)
    {
        var (response, result) = await client.POSTAsync<
            PostActVideo,
            PostActVideoRequest,
            PostActVideoResponse
        >(new() { ActId = actId, MediaItemId = mediaItemId });
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        return result.VideoId;
    }

    internal static async Task<int> VideoOfAsync(
        ApiTestFixture fixture,
        HttpClient client,
        int actId,
        double seconds,
        CancellationToken ct
    )
    {
        var mediaItemId = await UploadVideoAsync(client, actId, ct);
        await fixture.RenderSongDirectlyAsync(mediaItemId, seconds, ct);

        return await AddVideoAsync(client, actId, mediaItemId);
    }

    internal static async Task PlaceVideoAsync(
        HttpClient client,
        int actId,
        int videoId,
        double atSeconds
    )
    {
        var response = await client.PUTAsync<PutActVideoStart, PutActVideoStartRequest>(
            new()
            {
                ActId = actId,
                VideoId = videoId,
                AtSeconds = atSeconds,
            }
        );
        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
    }

    internal static Task<HttpResponseMessage> PreferVideoAsync(
        HttpClient client,
        int actId,
        int videoId
    ) =>
        client.POSTAsync<PostActVideoPreference, PostActVideoPreferenceRequest>(
            new() { ActId = actId, VideoId = videoId }
        );

    internal static async Task<StudioVideoDto> VideoInStudioAsync(
        HttpClient client,
        int actId,
        int videoId
    ) =>
        (await StudioOfAsync(client, actId)).Studio!.Videos.Single(video =>
            video.VideoId == videoId
        );

    internal static ChoreographyTrackDataDto TrackAt(
        int spotId,
        int songMediaItemId,
        params (double Seconds, double RightMetres)[] keyframes
    ) =>
        EasedTrackAt(
            spotId,
            songMediaItemId,
            [
                .. keyframes.Select(keyframe =>
                    (keyframe.Seconds, keyframe.RightMetres, KeyframeEasing.Linear)
                ),
            ]
        );

    internal static ChoreographyTrackDataDto EasedTrackAt(
        int spotId,
        int songMediaItemId,
        params (double Seconds, double RightMetres, KeyframeEasing Easing)[] keyframes
    ) =>
        new()
        {
            SpotId = spotId,
            Keyframes =
            [
                .. keyframes.Select(keyframe => new ChoreographyKeyframeDataDto
                {
                    SourceMediaItemId = songMediaItemId,
                    Seconds = keyframe.Seconds,
                    Position = new() { RightMetres = keyframe.RightMetres, BackMetres = 1 },
                    Bend = null,
                    Easing = keyframe.Easing,
                    FacingDegrees = null,
                }),
            ],
        };

    internal static async Task<ChoreographyOverlapConflictDto> OverlapConflictOf(
        HttpResponseMessage response
    )
    {
        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);

        return (await response.Content.ReadFromJsonAsync<ChoreographyOverlapConflictDto>())!;
    }

    internal static async Task<IReadOnlyList<ChoreographyVersionSummaryDto>> VersionsOfAsync(
        HttpClient client,
        int actId
    ) => (await VersionPageOfAsync(client, actId, null)).Versions;

    internal static async Task<GetActChoreographyVersionsResponse> VersionPageOfAsync(
        HttpClient client,
        int actId,
        int? before
    )
    {
        var (response, result) = await client.GETAsync<
            GetActChoreographyVersions,
            GetActChoreographyVersionsRequest,
            GetActChoreographyVersionsResponse
        >(new() { ActId = actId, Before = before });
        response.EnsureSuccessStatusCode();

        return result;
    }

    internal static async Task<(HttpResponseMessage Response, int Version)> RestoreAsync(
        HttpClient client,
        int actId,
        int version
    )
    {
        var (response, result) = await client.POSTAsync<
            RestoreActChoreographyVersion,
            RestoreActChoreographyVersionRequest,
            RestoreActChoreographyVersionResponse
        >(new() { ActId = actId, Version = version });

        return (response, response.IsSuccessStatusCode ? result.Version : 0);
    }

    internal static Task<CroppedDance> CroppedDanceAsync(
        ApiTestFixture fixture,
        CancellationToken ct
    ) => CroppedDanceAsync(fixture, [(0, 2, "Einmarsch")], ct);

    internal static async Task<CroppedDance> CroppedDanceAsync(
        ApiTestFixture fixture,
        IReadOnlyList<(int First, int Last, string Name)> parts,
        CancellationToken ct
    )
    {
        var ctx = await fixture.BuildAsync(StudioSeeds.GardeWithDancers(fixture.Today), ct);
        var actId = await GardetanzAsync(ctx, ct);
        var admin = await ctx.Identity.ClientForAsync(GardeAdmin, ct);
        await SongOfAsync(fixture, admin, actId, 180, ct);
        var stepIds = await StepsBetweenAsync(admin, actId, 30, 90);
        foreach (var (first, last, name) in parts)
            await AddPartAsync(admin, actId, stepIds[first], stepIds[last], name);
        var songId = (await StudioOfAsync(admin, actId)).Studio!.Songs[0].SongId;
        await CutSongAsync(admin, actId, songId, 0, 60);

        return new CroppedDance(admin, actId, songId, [.. stepIds]);
    }

    internal static async Task<(HttpResponseMessage Response, int RemovalId)> RemoveStepsAsync(
        HttpClient client,
        int actId,
        IReadOnlyList<int> stepIds
    )
    {
        var (response, result) = await client.POSTAsync<
            PostActStepRemoval,
            PostActStepRemovalRequest,
            PostActStepRemovalResponse
        >(new() { ActId = actId, StepIds = stepIds });

        return (response, response.IsSuccessStatusCode ? result.RemovalId : 0);
    }

    internal static async Task<(HttpResponseMessage Response, int RemovalId)> RemoveVideoAsync(
        HttpClient client,
        int actId,
        int videoId
    )
    {
        var (response, result) = await client.POSTAsync<
            PostActVideoRemoval,
            PostActVideoRemovalRequest,
            PostActVideoRemovalResponse
        >(new() { ActId = actId, VideoId = videoId });

        return (response, response.IsSuccessStatusCode ? result.RemovalId : 0);
    }

    internal static Task<HttpResponseMessage> UndoVideoRemovalAsync(
        HttpClient client,
        int actId,
        int removalId
    ) =>
        client.DELETEAsync<DeleteActVideoRemovalById, DeleteActVideoRemovalByIdRequest>(
            new() { ActId = actId, RemovalId = removalId }
        );

    internal static async Task NameVideoAsync(
        HttpClient client,
        int actId,
        int videoId,
        string name
    )
    {
        var response = await client.PUTAsync<PutActVideo, PutActVideoRequest>(
            new()
            {
                ActId = actId,
                VideoId = videoId,
                Name = name,
            }
        );
        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
    }

    internal sealed record CroppedDance(HttpClient Admin, int ActId, int SongId, int[] StepIds);
}
