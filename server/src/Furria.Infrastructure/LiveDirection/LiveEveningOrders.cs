using System.Diagnostics.Contracts;
using Furria.Application.LiveDirection;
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

    internal static async Task<IReadOnlyList<int>> TrialOrderOfAsync(
        this AppDbContext dbContext,
        int liveEveningId,
        CancellationToken ct
    ) =>
        await dbContext
            .LiveEveningLines.AsNoTracking()
            .Where(line => line.LiveEveningId == liveEveningId)
            .OrderBy(line => line.Position)
            .Select(line => line.ActId)
            .ToListAsync(ct);

    [Pure]
    internal static IReadOnlyList<int> TrialOrderOf(LiveEvening evening) =>
        [.. evening.Lines.OrderBy(line => line.Position).Select(line => line.ActId)];

    [Pure]
    internal static IReadOnlyList<LiveLine> NothingRunOf(IReadOnlyList<int> order) =>
        [.. order.Select(actId => new LiveLine(actId, LiveLineState.Coming))];

    [Pure]
    internal static LiveState StateOf(LiveEvening evening) =>
        new(evening.Phase, evening.StageActId);

    [Pure]
    internal static LiveEveningDetails DetailsOf(LiveEvening evening) =>
        new()
        {
            LiveEveningId = evening.Id,
            IsTrial = evening.IsTrial,
            Phase = evening.Phase,
            Version = evening.Version,
            StartedAt = evening.StartedAt,
            EndedAt = evening.EndedAt,
        };
}
