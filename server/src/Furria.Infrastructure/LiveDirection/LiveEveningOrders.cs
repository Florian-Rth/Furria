using System.Diagnostics.Contracts;
using Furria.Core.LiveDirection;
using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.LiveDirection;

internal static class LiveEveningOrders
{
    internal static async Task<IReadOnlyList<int>> OrderOfAsync(
        this AppDbContext dbContext,
        LiveEvening evening,
        CancellationToken ct
    ) =>
        evening.IsTrial
            ? TrialOrderOf(evening)
            : await dbContext.PlacedOrderOfAsync(evening.CalendarEntryId, ct);

    internal static async Task<IReadOnlyList<int>> PlacedOrderOfAsync(
        this AppDbContext dbContext,
        int eventId,
        CancellationToken ct
    ) =>
        await dbContext
            .Appearances.AsNoTracking()
            .Where(appearance =>
                appearance.CalendarEntryId == eventId && appearance.Position != null
            )
            .OrderBy(appearance => appearance.Position)
            .ThenBy(appearance => appearance.Id)
            .Select(appearance => appearance.ActId)
            .ToListAsync(ct);

    [Pure]
    internal static IReadOnlyList<int> TrialOrderOf(LiveEvening evening) =>
        [.. evening.Lines.OrderBy(line => line.Position).Select(line => line.ActId)];

    [Pure]
    internal static LiveState StateOf(LiveEvening evening) =>
        new(evening.Phase, evening.StageActId);
}
