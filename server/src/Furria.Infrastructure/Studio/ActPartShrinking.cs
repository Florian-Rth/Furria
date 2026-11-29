using System.Diagnostics.Contracts;
using Furria.Core.Studio;
using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.Studio;

public static class ActPartShrinking
{
    public static async Task<IReadOnlyList<PartSnapshot>> ShrinkPartsEndingOnAsync(
        this AppDbContext dbContext,
        int actId,
        PartTiling parts,
        IReadOnlySet<int> removedStepIds,
        CancellationToken ct
    )
    {
        var stepIds = removedStepIds.ToList();
        var ending = await dbContext
            .ActParts.Where(part =>
                part.ActId == actId
                && (stepIds.Contains(part.FirstStepId) || stepIds.Contains(part.LastStepId))
            )
            .ToListAsync(ct);
        IReadOnlyList<PartSnapshot> before = [.. ending.Select(part => part.Snapshot())];

        foreach (var part in ending)
            if (ActParts.WithoutSteps(parts, RangeOf(part), removedStepIds) is { } shrunk)
            {
                part.FirstStepId = shrunk.FirstStepId;
                part.LastStepId = shrunk.LastStepId;
            }
            else
                dbContext.ActParts.Remove(part);
        await dbContext.SaveChangesAsync(ct);

        return before;
    }

    [Pure]
    private static PartRange RangeOf(ActPart part) =>
        new(part.Id, part.FirstStepId, part.LastStepId);
}
