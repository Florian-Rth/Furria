using Furria.Application.Results;
using Furria.Application.Studio;
using Furria.Core.Studio;
using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.Studio;

public sealed class ActVideoRemovalService
{
    private const string UnknownVideoMessage = "Dieses Video gibt es im Auftritt nicht.";
    private const string NothingToUndoMessage = "Hier gibt es nichts mehr rückgängig zu machen.";
    private const string FullShelfMessage = "Mehr Videos passen nicht in einen Auftritt.";
    private const string FileTakenMessage =
        "Die Videodatei gehört inzwischen wieder zum Auftritt. Rückgängig ist nicht mehr möglich.";

    private readonly AppDbContext _dbContext;
    private readonly ActStudioGate _gate;

    public ActVideoRemovalService(AppDbContext dbContext, ActStudioGate gate)
    {
        _dbContext = dbContext;
        _gate = gate;
    }

    public async Task<Result<int>> RemoveAsync(
        int accountId,
        RemoveActVideoCommand command,
        CancellationToken ct
    )
    {
        var editable = await _gate.EditableStudioAsync(accountId, command.ActId, ct);
        if (!editable.IsSuccess)
            return Result<int>.Carrying(editable);

        await using var transaction = await _dbContext.Database.BeginTransactionAsync(ct);
        await _dbContext.LockStudioOfActAsync(command.ActId, ct);
        var video = await _dbContext.ActVideos.SingleOrDefaultAsync(
            row => row.Id == command.VideoId && row.ActId == command.ActId,
            ct
        );
        if (video is null)
            return Result<int>.NotFound(UnknownVideoMessage);

        await DropEarlierRemovalAsync(command.ActId, ct);
        var removal = ActVideoRemoval.Of(video);
        _dbContext.ActVideos.Remove(video);
        _dbContext.ActVideoRemovals.Add(removal);
        await _dbContext.SaveChangesAsync(ct);
        await transaction.CommitAsync(ct);

        return Result<int>.Success(removal.Id);
    }

    public async Task<Result> UndoAsync(
        int accountId,
        UndoActVideoRemovalCommand command,
        CancellationToken ct
    )
    {
        var editable = await _gate.EditableStudioAsync(accountId, command.ActId, ct);
        if (!editable.IsSuccess)
            return editable;

        await using var transaction = await _dbContext.Database.BeginTransactionAsync(ct);
        await _dbContext.LockStudioOfActAsync(command.ActId, ct);
        var removal = await _dbContext.ActVideoRemovals.SingleOrDefaultAsync(
            row => row.Id == command.RemovalId && row.ActId == command.ActId,
            ct
        );
        if (removal is null)
            return Result.NotFound(NothingToUndoMessage);
        if (await _dbContext.ActVideos.AnyAsync(row => row.MediaItemId == removal.MediaItemId, ct))
            return Result.Conflict(FileTakenMessage);
        if (
            await _dbContext.ActVideos.CountAsync(row => row.ActId == command.ActId, ct)
            >= ActVideo.MostPerAct
        )
            return Result.Conflict(FullShelfMessage);

        _dbContext.ActVideos.Add(removal.Restored(await MusicFileRemainsAsync(removal, ct)));
        _dbContext.ActVideoRemovals.Remove(removal);
        await _dbContext.SaveChangesAsync(ct);
        await transaction.CommitAsync(ct);

        return Result.Success();
    }

    private Task DropEarlierRemovalAsync(int actId, CancellationToken ct) =>
        _dbContext
            .MediaItems.Where(item =>
                _dbContext.ActVideoRemovals.Any(removal =>
                    removal.ActId == actId && removal.MediaItemId == item.Id
                )
            )
            .ExecuteDeleteAsync(ct);

    private async Task<bool> MusicFileRemainsAsync(ActVideoRemoval removal, CancellationToken ct) =>
        removal.StartSourceMediaItemId is { } fileId
        && await _dbContext.MediaItems.AnyAsync(
            item => item.Id == fileId && item.OwnerActId == removal.ActId,
            ct
        );
}
