using System.Diagnostics.Contracts;
using Furria.Application.Results;
using Furria.Application.RunningOrders;
using Furria.Application.Studio;
using Furria.Core.Studio;
using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.Studio;

public sealed class ActSpotService
{
    private readonly AppDbContext _dbContext;
    private readonly ActStudioGate _gate;

    public ActSpotService(AppDbContext dbContext, ActStudioGate gate)
    {
        _dbContext = dbContext;
        _gate = gate;
    }

    public async Task<Result> HoldAsync(
        int accountId,
        HoldSpotsCommand command,
        CancellationToken ct
    )
    {
        var editable = await _gate.EditableActAsync(accountId, command.ActId, ct);
        if (!editable.IsSuccess)
            return Result.Carrying(editable);
        if (command.HolderIds.OfType<int>().Any(personId => !IsInCast(editable.Value, personId)))
            return Result.Conflict(SpotHolderRule.NotInGroupMessage);

        await using var transaction = await _dbContext.Database.BeginTransactionAsync(ct);
        await _dbContext.LockStudioOfActAsync(command.ActId, ct);
        var spots = await _dbContext
            .Spots.Where(spot => spot.ActId == command.ActId)
            .OrderBy(spot => spot.Number)
            .ToListAsync(ct);
        await ReleaseMovingHoldersAsync(spots, command.HolderIds, ct);
        HandOut(command.ActId, spots, command.HolderIds);
        await _dbContext.SaveChangesAsync(ct);
        await transaction.CommitAsync(ct);

        return Result.Success();
    }

    private static bool IsInCast(ActSummary act, int personId) =>
        act.Cast.Any(member => member.PersonId == personId);

    [Pure]
    private static int? HolderAt(IReadOnlyList<int?> holderIds, int index) =>
        index < holderIds.Count ? holderIds[index] : null;

    private async Task ReleaseMovingHoldersAsync(
        IReadOnlyList<Spot> spots,
        IReadOnlyList<int?> holderIds,
        CancellationToken ct
    )
    {
        foreach (var (spot, index) in spots.Select((spot, index) => (spot, index)))
        {
            if (spot.PersonId != HolderAt(holderIds, index))
                spot.PersonId = null;
        }

        await _dbContext.SaveChangesAsync(ct);
    }

    private void HandOut(int actId, IReadOnlyList<Spot> spots, IReadOnlyList<int?> holderIds)
    {
        foreach (var (spot, index) in spots.Select((spot, index) => (spot, index)))
            spot.PersonId = HolderAt(holderIds, index);

        var nextNumber = (spots.LastOrDefault()?.Number ?? Spot.FirstNumber - 1) + 1;
        _dbContext.Spots.AddRange(
            holderIds
                .Skip(spots.Count)
                .Select(
                    (personId, offset) =>
                        new Spot
                        {
                            ActId = actId,
                            Number = nextNumber + offset,
                            PersonId = personId,
                        }
                )
        );
    }
}
