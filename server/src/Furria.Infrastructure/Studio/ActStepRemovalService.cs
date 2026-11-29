using System.Diagnostics.Contracts;
using Furria.Application.Results;
using Furria.Application.Studio;
using Furria.Core.Studio;
using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.Studio;

public sealed class ActStepRemovalService
{
    private const string UnknownStepMessage = "Diesen Schritt gibt es im Auftritt nicht.";
    private const string NothingToUndoMessage = "Hier gibt es nichts mehr rückgängig zu machen.";
    private const string ChangedSinceMessage =
        "Seit dem Löschen wurden die Schritte geändert. Rückgängig ist nicht mehr möglich.";

    private readonly AppDbContext _dbContext;
    private readonly ActStudioGate _gate;
    private readonly ActTimelineReader _timelines;

    public ActStepRemovalService(
        AppDbContext dbContext,
        ActStudioGate gate,
        ActTimelineReader timelines
    )
    {
        _dbContext = dbContext;
        _gate = gate;
        _timelines = timelines;
    }

    public async Task<Result<int>> RemoveAsync(
        int accountId,
        RemoveActStepsCommand command,
        CancellationToken ct
    )
    {
        var editable = await _gate.EditableStudioAsync(accountId, command.ActId, ct);
        if (!editable.IsSuccess)
            return Result<int>.Carrying(editable);

        await using var transaction = await _dbContext.Database.BeginTransactionAsync(ct);
        await _dbContext.LockStudioOfActAsync(command.ActId, ct);
        var stepIds = command.StepIds.Distinct().ToList();
        var steps = await _dbContext
            .ActSteps.Where(step => step.ActId == command.ActId && stepIds.Contains(step.Id))
            .ToListAsync(ct);
        if (steps.Count != stepIds.Count)
            return Result<int>.NotFound(UnknownStepMessage);

        var timeline = await _timelines.TimelineOfAsync(command.ActId, ct);
        var parts = await _dbContext.ShrinkPartsEndingOnAsync(
            command.ActId,
            timeline.Parts,
            stepIds.ToHashSet(),
            ct
        );
        _dbContext.ActSteps.RemoveRange(steps);
        await _dbContext.SaveChangesAsync(ct);
        var removalId = await KeepUndoAsync(
            command.ActId,
            new StepsBeforeRemoval([.. steps.Select(SnapshotOf)], parts),
            ct
        );
        await transaction.CommitAsync(ct);

        return Result<int>.Success(removalId);
    }

    public async Task<Result> UndoAsync(
        int accountId,
        UndoActStepRemovalCommand command,
        CancellationToken ct
    )
    {
        var actId = command.ActId;
        var editable = await _gate.EditableStudioAsync(accountId, actId, ct);
        if (!editable.IsSuccess)
            return editable;

        await using var transaction = await _dbContext.Database.BeginTransactionAsync(ct);
        await _dbContext.LockStudioOfActAsync(actId, ct);
        var removal = await _dbContext.ActStepRemovals.SingleOrDefaultAsync(
            row => row.Id == command.RemovalId && row.ActId == actId,
            ct
        );
        if (removal is null)
            return Result.NotFound(NothingToUndoMessage);
        if (
            (await StateOfAsync(actId, ct)).Fingerprint() != removal.Fingerprint
            || !await AllFilesRemainAsync(actId, removal.Before.Steps, ct)
        )
            return Result.Conflict(ChangedSinceMessage);

        await RestoreAsync(actId, removal.Before, ct);
        _dbContext.ActStepRemovals.Remove(removal);
        await _dbContext.SaveChangesAsync(ct);
        await transaction.CommitAsync(ct);

        return Result.Success();
    }

    private async Task<int> KeepUndoAsync(
        int actId,
        StepsBeforeRemoval before,
        CancellationToken ct
    )
    {
        await _dbContext.ActStepRemovals.Where(row => row.ActId == actId).ExecuteDeleteAsync(ct);
        var removal = new ActStepRemoval
        {
            ActId = actId,
            Before = before,
            Fingerprint = (await StateOfAsync(actId, ct)).Fingerprint(),
        };
        _dbContext.ActStepRemovals.Add(removal);
        await _dbContext.SaveChangesAsync(ct);

        return removal.Id;
    }

    private async Task RestoreAsync(int actId, StepsBeforeRemoval before, CancellationToken ct)
    {
        _dbContext.ActSteps.AddRange(before.Steps.Select(step => StepOf(actId, step)));
        await _dbContext.SaveChangesAsync(ct);

        var partIds = before.Parts.Select(part => part.PartId).ToList();
        var kept = await _dbContext
            .ActParts.Where(part => partIds.Contains(part.Id))
            .ToDictionaryAsync(part => part.Id, ct);
        foreach (var snapshot in before.Parts)
            if (kept.TryGetValue(snapshot.PartId, out var part))
            {
                part.FirstStepId = snapshot.FirstStepId;
                part.LastStepId = snapshot.LastStepId;
            }
            else
                _dbContext.ActParts.Add(PartOf(actId, snapshot));
    }

    private async Task<ActStepsState> StateOfAsync(int actId, CancellationToken ct) =>
        new(
            [
                .. (
                    await _dbContext
                        .ActSteps.AsNoTracking()
                        .Where(step => step.ActId == actId)
                        .ToListAsync(ct)
                ).Select(step => step.Borders()),
            ],
            await _dbContext
                .ActParts.AsNoTracking()
                .Where(part => part.ActId == actId)
                .Select(part => new PartSnapshot(
                    part.Id,
                    part.Name,
                    part.FirstStepId,
                    part.LastStepId
                ))
                .ToListAsync(ct)
        );

    private async Task<bool> AllFilesRemainAsync(
        int actId,
        IReadOnlyList<StepSnapshot> steps,
        CancellationToken ct
    )
    {
        var fileIds = steps.SelectMany(step => step.FileIds()).Distinct().ToList();

        return await _dbContext.MediaItems.CountAsync(
                item => item.OwnerActId == actId && fileIds.Contains(item.Id),
                ct
            ) == fileIds.Count;
    }

    [Pure]
    private static StepSnapshot SnapshotOf(ActStep step) => new(step.Borders(), step.Name);

    [Pure]
    private static ActStep StepOf(int actId, StepSnapshot snapshot)
    {
        var step = new ActStep
        {
            Id = snapshot.Borders.StepId,
            ActId = actId,
            Name = snapshot.Name,
        };
        step.AnchorTo(snapshot.Borders);

        return step;
    }

    [Pure]
    private static ActPart PartOf(int actId, PartSnapshot snapshot) =>
        new()
        {
            Id = snapshot.PartId,
            ActId = actId,
            Name = snapshot.Name,
            FirstStepId = snapshot.FirstStepId,
            LastStepId = snapshot.LastStepId,
        };
}
