using System.Diagnostics.Contracts;
using Furria.Application.Results;
using Furria.Application.Studio;
using Furria.Core.Media;
using Furria.Core.Studio;
using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.Studio;

public sealed class ActSongService
{
    private const string UnknownSongFileMessage = "Diese Musikdatei gehört nicht zum Auftritt.";
    private const string SongTwiceMessage = "Dieses Lied ist schon in der Musik des Auftritts.";
    private const string FullMixMessage = "Mehr Lieder passen nicht in die Musik eines Auftritts.";
    private const string UnknownSongMessage = "Dieses Lied gibt es im Auftritt nicht.";
    private const string StaleOrderMessage =
        "Die Lieder haben sich inzwischen geändert. Lade die Musik neu und ordne sie erneut.";
    private const string CutPastEndMessage = "Das Ende liegt hinter dem Ende des Lieds.";
    private const string OverlapMessage =
        "Dieser Ausschnitt reicht in einen anderen Song derselben Datei.";
    private const string SplitOutsideMessage =
        "Teilen geht nur mit mindestens einer halben Sekunde Song auf beiden Seiten.";
    private const string FirstBeatPastEndMessage =
        "Die erste Eins liegt hinter dem Ende des Lieds.";

    private readonly AppDbContext _dbContext;
    private readonly ActStudioGate _gate;

    public ActSongService(AppDbContext dbContext, ActStudioGate gate)
    {
        _dbContext = dbContext;
        _gate = gate;
    }

    public async Task<Result<int>> AddAsync(
        int accountId,
        AddActSongCommand command,
        CancellationToken ct
    )
    {
        var editable = await _gate.EditableStudioAsync(accountId, command.ActId, ct);
        if (!editable.IsSuccess)
            return Result<int>.Carrying(editable);

        await using var transaction = await _dbContext.Database.BeginTransactionAsync(ct);
        await _dbContext.LockStudioOfActAsync(command.ActId, ct);
        if (!await IsSongFileOfAsync(command.ActId, command.MediaItemId, ct))
            return Result<int>.NotFound(UnknownSongFileMessage);
        if (await IsSongAsync(command.MediaItemId, ct))
            return Result<int>.Conflict(SongTwiceMessage);
        if (await SongCountOfAsync(command.ActId, ct) >= ActSong.MostPerAct)
            return Result<int>.Conflict(FullMixMessage);

        var song = new ActSong
        {
            ActId = command.ActId,
            MediaItemId = command.MediaItemId,
            Position = await NextPositionAsync(command.ActId, ct),
        };
        _dbContext.ActSongs.Add(song);
        await _dbContext.SaveChangesAsync(ct);
        await transaction.CommitAsync(ct);

        return Result<int>.Success(song.Id);
    }

    public async Task<Result> OrderAsync(
        int accountId,
        ActSongOrderCommand command,
        CancellationToken ct
    )
    {
        var editable = await _gate.EditableStudioAsync(accountId, command.ActId, ct);
        if (!editable.IsSuccess)
            return editable;

        await using var transaction = await _dbContext.Database.BeginTransactionAsync(ct);
        await _dbContext.LockStudioOfActAsync(command.ActId, ct);
        var songs = await _dbContext
            .ActSongs.Where(song => song.ActId == command.ActId)
            .ToDictionaryAsync(song => song.Id, ct);
        if (!NamesEachSongOnce(command.SongIds, songs.Keys))
            return Result.Conflict(StaleOrderMessage);

        foreach (var (songId, position) in command.SongIds.Select((id, index) => (id, index)))
            songs[songId].Position = position;
        await _dbContext.SaveChangesAsync(ct);
        await transaction.CommitAsync(ct);

        return Result.Success();
    }

    public async Task<Result> CutAsync(
        int accountId,
        ActSongCutCommand command,
        CancellationToken ct
    )
    {
        var editable = await _gate.EditableStudioAsync(accountId, command.ActId, ct);
        if (!editable.IsSuccess)
            return editable;

        await using var transaction = await _dbContext.Database.BeginTransactionAsync(ct);
        await _dbContext.LockStudioOfActAsync(command.ActId, ct);
        var song = await _dbContext
            .ActSongs.Include(song => song.MediaItem)
            .SingleOrDefaultAsync(
                song => song.Id == command.SongId && song.ActId == command.ActId,
                ct
            );
        if (song is null)
            return Result.NotFound(UnknownSongMessage);
        if (BeyondTheSongRefusalOf(command, song.MediaItem!.DurationSeconds) is { } refused)
            return refused;

        var cut = new MusicCut(song.MediaItemId, command.StartSeconds, command.EndSeconds);
        if ((await SiblingCutsOfAsync(song, ct)).Any(cut.Overlaps))
            return Result.Conflict(OverlapMessage);

        Recut(song, command, song.MediaItem.Audio);
        await _dbContext.SaveChangesAsync(ct);
        await transaction.CommitAsync(ct);

        return Result.Success();
    }

    public async Task<Result> RenameAsync(
        int accountId,
        ActSongNameCommand command,
        CancellationToken ct
    )
    {
        var editable = await _gate.EditableStudioAsync(accountId, command.ActId, ct);
        if (!editable.IsSuccess)
            return editable;

        var renamed = await _dbContext
            .ActSongs.Where(song => song.Id == command.SongId && song.ActId == command.ActId)
            .ExecuteUpdateAsync(
                setters => setters.SetProperty(song => song.Name, NameOf(command.Name)),
                ct
            );

        return renamed == 0 ? Result.NotFound(UnknownSongMessage) : Result.Success();
    }

    public async Task<Result<int>> SplitAsync(
        int accountId,
        SplitActSongCommand command,
        CancellationToken ct
    )
    {
        var editable = await _gate.EditableStudioAsync(accountId, command.ActId, ct);
        if (!editable.IsSuccess)
            return Result<int>.Carrying(editable);

        await using var transaction = await _dbContext.Database.BeginTransactionAsync(ct);
        await _dbContext.LockStudioOfActAsync(command.ActId, ct);
        var song = await _dbContext
            .ActSongs.Include(song => song.MediaItem)
            .SingleOrDefaultAsync(
                song => song.Id == command.SongId && song.ActId == command.ActId,
                ct
            );
        if (song is null)
            return Result<int>.NotFound(UnknownSongMessage);
        if (!CutOf(song).CanSplitAt(command.AtSeconds))
            return Result<int>.Validation(SplitOutsideMessage);
        if (await SongCountOfAsync(command.ActId, ct) >= ActSong.MostPerAct)
            return Result<int>.Conflict(FullMixMessage);

        var secondHalf = SecondHalfOf(song, command.AtSeconds);
        await _dbContext
            .ActSongs.Where(later => later.ActId == song.ActId && later.Position > song.Position)
            .ExecuteUpdateAsync(
                setters =>
                    setters.SetProperty(later => later.Position, later => later.Position + 1),
                ct
            );
        song.EndSeconds = command.AtSeconds;
        _dbContext.ActSongs.Add(secondHalf);
        await _dbContext.SaveChangesAsync(ct);
        await transaction.CommitAsync(ct);

        return Result<int>.Success(secondHalf.Id);
    }

    public async Task<Result> RemoveAsync(
        int accountId,
        RemoveActSongCommand command,
        CancellationToken ct
    )
    {
        var editable = await _gate.EditableStudioAsync(accountId, command.ActId, ct);
        if (!editable.IsSuccess)
            return editable;

        await using var transaction = await _dbContext.Database.BeginTransactionAsync(ct);
        await _dbContext.LockStudioOfActAsync(command.ActId, ct);
        var removed = await _dbContext
            .ActSongs.Where(song => song.Id == command.SongId && song.ActId == command.ActId)
            .ExecuteDeleteAsync(ct);
        await transaction.CommitAsync(ct);

        return removed == 0 ? Result.NotFound(UnknownSongMessage) : Result.Success();
    }

    private Task<bool> IsSongFileOfAsync(int actId, int mediaItemId, CancellationToken ct) =>
        _dbContext.MediaItems.AnyAsync(
            item =>
                item.Id == mediaItemId
                && item.OwnerKind == MediaOwnerKind.Act
                && item.OwnerActId == actId
                && item.Kind == MediaKind.Audio,
            ct
        );

    private Task<bool> IsSongAsync(int mediaItemId, CancellationToken ct) =>
        _dbContext.ActSongs.AnyAsync(song => song.MediaItemId == mediaItemId, ct);

    private async Task<IReadOnlyList<MusicCut>> SiblingCutsOfAsync(
        ActSong song,
        CancellationToken ct
    ) =>
        [
            .. (
                await _dbContext
                    .ActSongs.AsNoTracking()
                    .Where(sibling =>
                        sibling.ActId == song.ActId
                        && sibling.MediaItemId == song.MediaItemId
                        && sibling.Id != song.Id
                    )
                    .Select(sibling => new { sibling.StartSeconds, sibling.EndSeconds })
                    .ToListAsync(ct)
            ).Select(sibling =>
                MusicCut.OfSong(
                    song.MediaItemId,
                    sibling.StartSeconds,
                    sibling.EndSeconds,
                    song.MediaItem!.DurationSeconds
                )
            ),
        ];

    private Task<int> SongCountOfAsync(int actId, CancellationToken ct) =>
        _dbContext.ActSongs.CountAsync(song => song.ActId == actId, ct);

    private async Task<int> NextPositionAsync(int actId, CancellationToken ct) =>
        await _dbContext
            .ActSongs.Where(song => song.ActId == actId)
            .MaxAsync(song => (int?)song.Position, ct)
            is { } last
            ? last + 1
            : 0;

    [Pure]
    private static bool NamesEachSongOnce(IReadOnlyList<int> songIds, IEnumerable<int> actual) =>
        songIds.Count == songIds.Distinct().Count() && songIds.ToHashSet().SetEquals(actual);

    [Pure]
    private static MusicCut CutOf(ActSong song) =>
        MusicCut.OfSong(
            song.MediaItemId,
            song.StartSeconds,
            song.EndSeconds,
            song.MediaItem!.DurationSeconds
        );

    private static void Recut(ActSong song, ActSongCutCommand command, MediaAudioFacts? analysed)
    {
        song.StartSeconds = command.StartSeconds;
        song.EndSeconds = command.EndSeconds;
        song.FirstBeatSeconds = HandSetBeat.Of(
            command.FirstBeatSeconds,
            analysed?.FirstBeatSeconds
        );
        song.TempoBpm = HandSetBeat.Of(command.TempoBpm, analysed?.TempoBpm);
    }

    [Pure]
    private static ActSong SecondHalfOf(ActSong song, double atSeconds) =>
        new()
        {
            ActId = song.ActId,
            MediaItemId = song.MediaItemId,
            Position = song.Position + 1,
            StartSeconds = atSeconds,
            EndSeconds = song.EndSeconds,
            FirstBeatSeconds = song.FirstBeatSeconds,
            TempoBpm = song.TempoBpm,
            Name = song.Name,
        };

    [Pure]
    private static Result? BeyondTheSongRefusalOf(ActSongCutCommand cut, double? durationSeconds) =>
        MusicFile.IsPastTheEnd(cut.EndSeconds, durationSeconds)
            ? Result.Validation(CutPastEndMessage)
        : MusicFile.IsPastTheEnd(cut.FirstBeatSeconds, durationSeconds)
            ? Result.Validation(FirstBeatPastEndMessage)
        : null;

    [Pure]
    private static string? NameOf(string? name) =>
        string.IsNullOrWhiteSpace(name) ? null : name.Trim();
}
