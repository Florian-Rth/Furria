using System.Diagnostics.Contracts;
using Furria.Application.Results;
using Furria.Application.Studio;
using Furria.Core.Media;
using Furria.Core.Sound;
using Furria.Core.Studio;
using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.Studio;

public sealed class ActVideoService
{
    private const string UnknownVideoFileMessage = "Diese Videodatei gehört nicht zum Auftritt.";
    private const string FullShelfMessage = "Mehr Videos passen nicht in einen Auftritt.";
    private const string UnknownVideoMessage = "Dieses Video gibt es im Auftritt nicht.";
    private const string PastTheMusicMessage = "Das Video beginnt erst nach dem Ende der Musik.";
    private const string BeforeTheMusicMessage = "Das Video endet, bevor die Musik beginnt.";
    private const string FailedVideoMessage = "Das Video ließ sich nicht vorbereiten.";
    private const string StillDevelopingMessage = "Das Video wird noch verarbeitet.";
    private const string NoSoundtrackMessage =
        "Das Video hat keinen Ton, der sich vergleichen lässt.";
    private const string NoMusicMessage = "Der Auftritt hat noch keine Musik.";
    private const string MusicDevelopingMessage = "Die Musik wird noch ausgewertet.";
    private const string NoMatchMessage =
        "Im Ton des Videos wurde die Musik nicht gefunden. Lege es von Hand an.";

    private readonly AppDbContext _dbContext;
    private readonly ActStudioGate _gate;
    private readonly ActTimelineReader _timelines;
    private readonly SoundProfiles _profiles;
    private readonly TimeProvider _timeProvider;

    public ActVideoService(
        AppDbContext dbContext,
        ActStudioGate gate,
        ActTimelineReader timelines,
        SoundProfiles profiles,
        TimeProvider timeProvider
    )
    {
        _dbContext = dbContext;
        _gate = gate;
        _timelines = timelines;
        _profiles = profiles;
        _timeProvider = timeProvider;
    }

    public async Task<Result<int>> AddAsync(
        int accountId,
        AddActVideoCommand command,
        CancellationToken ct
    )
    {
        var editable = await _gate.EditableStudioAsync(accountId, command.ActId, ct);
        if (!editable.IsSuccess)
            return Result<int>.Carrying(editable);
        if (!await IsVideoFileOfAsync(command.ActId, command.MediaItemId, ct))
            return Result<int>.NotFound(UnknownVideoFileMessage);
        if (await _dbContext.ActVideos.AnyAsync(row => row.MediaItemId == command.MediaItemId, ct))
            return Result<int>.Conflict(WriteConflictMessages.DuplicateActVideo);
        if (await IsShelfFullAsync(command.ActId, ct))
            return Result<int>.Conflict(FullShelfMessage);

        var video = new ActVideo { ActId = command.ActId, MediaItemId = command.MediaItemId };
        _dbContext.ActVideos.Add(video);
        var saved = await _dbContext.SaveOrConflictAsync(ct);

        return saved.IsSuccess ? Result<int>.Success(video.Id) : Result<int>.Carrying(saved);
    }

    public async Task<Result> RenameAsync(
        int accountId,
        ActVideoNameCommand command,
        CancellationToken ct
    )
    {
        var editable = await _gate.EditableStudioAsync(accountId, command.ActId, ct);
        if (!editable.IsSuccess)
            return editable;

        var renamed = await VideoRowsOf(command.ActId, command.VideoId)
            .ExecuteUpdateAsync(
                setters => setters.SetProperty(row => row.Name, NameOf(command.Name)),
                ct
            );

        return renamed == 0 ? Result.NotFound(UnknownVideoMessage) : Result.Success();
    }

    public async Task<Result> PlaceAsync(
        int accountId,
        PlaceActVideoCommand command,
        CancellationToken ct
    )
    {
        var editable = await _gate.EditableStudioAsync(accountId, command.ActId, ct);
        if (!editable.IsSuccess)
            return editable;

        await using var transaction = await _dbContext.Database.BeginTransactionAsync(ct);
        var video = await VideoRowsOf(command.ActId, command.VideoId)
            .Include(row => row.MediaItem)
            .SingleOrDefaultAsync(ct);
        if (video is null)
            return Result.NotFound(UnknownVideoMessage);

        var placed = await PlaceAtAsync(video, command.StartSeconds, needsCheck: false, ct);
        if (!placed.IsSuccess)
            return placed;
        await transaction.CommitAsync(ct);

        return Result.Success();
    }

    public async Task<Result<ActVideoAlignmentDetails>> AlignAsync(
        int accountId,
        ActVideoCommand command,
        CancellationToken ct
    )
    {
        var editable = await _gate.EditableStudioAsync(accountId, command.ActId, ct);
        if (!editable.IsSuccess)
            return Result<ActVideoAlignmentDetails>.Carrying(editable);

        var video = await VideoRowsOf(command.ActId, command.VideoId)
            .Include(row => row.MediaItem)
            .SingleOrDefaultAsync(ct);
        if (video is null)
            return Result<ActVideoAlignmentDetails>.NotFound(UnknownVideoMessage);

        var match = await MatchOfAsync(video, ct);
        if (!match.IsSuccess)
            return Result<ActVideoAlignmentDetails>.Carrying(match);
        await using var transaction = await _dbContext.Database.BeginTransactionAsync(ct);
        var placed = await PlaceAtAsync(
            video,
            match.Value.OffsetSeconds,
            VideoMatching.NeedsCheck(match.Value),
            ct
        );
        if (!placed.IsSuccess)
            return Result<ActVideoAlignmentDetails>.Carrying(placed);
        await transaction.CommitAsync(ct);

        return Result<ActVideoAlignmentDetails>.Success(
            new ActVideoAlignmentDetails
            {
                StartSeconds = match.Value.OffsetSeconds,
                Confidence = match.Value.Confidence,
                NeedsCheck = VideoMatching.NeedsCheck(match.Value),
            }
        );
    }

    public async Task<Result> PreferAsync(
        int accountId,
        ActVideoCommand command,
        CancellationToken ct
    )
    {
        var editable = await _gate.EditableStudioAsync(accountId, command.ActId, ct);
        if (!editable.IsSuccess)
            return editable;

        var preferredAt = _timeProvider.GetUtcNow();
        var preferred = await VideoRowsOf(command.ActId, command.VideoId)
            .ExecuteUpdateAsync(
                setters => setters.SetProperty(row => row.PreferredAt, preferredAt),
                ct
            );

        return preferred == 0 ? Result.NotFound(UnknownVideoMessage) : Result.Success();
    }

    public async Task<Result> RemoveAsync(
        int accountId,
        ActVideoCommand command,
        CancellationToken ct
    )
    {
        var editable = await _gate.EditableStudioAsync(accountId, command.ActId, ct);
        if (!editable.IsSuccess)
            return editable;

        var removed = await _dbContext
            .MediaItems.Where(item =>
                VideoRowsOf(command.ActId, command.VideoId).Any(row => row.MediaItemId == item.Id)
            )
            .ExecuteDeleteAsync(ct);

        return removed == 0 ? Result.NotFound(UnknownVideoMessage) : Result.Success();
    }

    private async Task<Result> PlaceAtAsync(
        ActVideo video,
        double startSeconds,
        bool needsCheck,
        CancellationToken ct
    )
    {
        if (video.MediaItem!.DurationSeconds is not { } length)
            return Result.Conflict(StillDevelopingMessage);
        var timeline = await _timelines.TimelineOfAsync(video.ActId, ct);
        if (timeline.Music.LengthSeconds <= 0)
            return Result.Conflict(NoMusicMessage);
        if (startSeconds + length <= 0)
            return Result.Validation(BeforeTheMusicMessage);
        if (
            startSeconds >= timeline.Music.LengthSeconds
            || timeline.Music.VideoAnchorAt(startSeconds) is not { } anchor
        )
            return Result.Validation(PastTheMusicMessage);

        video.StartSourceMediaItemId = anchor.Music.SourceMediaItemId;
        video.StartSeconds = anchor.Music.Seconds;
        video.StartVideoSeconds = anchor.VideoSeconds;
        video.NeedsCheck = needsCheck;
        await _dbContext.SaveChangesAsync(ct);

        return Result.Success();
    }

    private async Task<Result<SoundAlignment>> MatchOfAsync(ActVideo video, CancellationToken ct)
    {
        if (video.MediaItem!.State == MediaItemState.Failed)
            return Result<SoundAlignment>.Conflict(FailedVideoMessage);
        if (video.MediaItem.State != MediaItemState.Ready)
            return Result<SoundAlignment>.Conflict(StillDevelopingMessage);
        if (await _profiles.ProfileOfAsync(video.MediaItem.StorageKey, ct) is not { } soundtrack)
            return Result<SoundAlignment>.Conflict(NoSoundtrackMessage);

        var music = await _timelines.MusicOfAsync(video.ActId, ct);
        if (music.Count == 0)
            return Result<SoundAlignment>.Conflict(NoMusicMessage);
        if (await _profiles.CutSoundsOfAsync(music, ct) is not { } sounds)
            return Result<SoundAlignment>.Conflict(MusicDevelopingMessage);

        return VideoMatching.StartOf(sounds, soundtrack) is { } alignment
            ? Result<SoundAlignment>.Success(alignment)
            : Result<SoundAlignment>.Validation(NoMatchMessage);
    }

    private async Task<bool> IsShelfFullAsync(int actId, CancellationToken ct) =>
        await _dbContext.ActVideos.CountAsync(row => row.ActId == actId, ct) >= ActVideo.MostPerAct;

    private IQueryable<ActVideo> VideoRowsOf(int actId, int videoId) =>
        _dbContext.ActVideos.Where(row => row.Id == videoId && row.ActId == actId);

    private Task<bool> IsVideoFileOfAsync(int actId, int mediaItemId, CancellationToken ct) =>
        _dbContext.MediaItems.AnyAsync(
            item =>
                item.Id == mediaItemId
                && item.OwnerKind == MediaOwnerKind.Act
                && item.OwnerActId == actId
                && item.Kind == MediaKind.Video,
            ct
        );

    [Pure]
    private static string? NameOf(string? name) =>
        string.IsNullOrWhiteSpace(name) ? null : name.Trim();
}
