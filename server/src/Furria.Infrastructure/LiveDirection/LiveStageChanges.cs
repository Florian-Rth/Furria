using System.Collections.Frozen;
using System.Diagnostics.Contracts;
using Furria.Application.Changes;

namespace Furria.Infrastructure.LiveDirection;

public static class LiveStageChanges
{
    private static readonly FrozenSet<DomainChange> StageChanges = new[]
    {
        DomainChange.LiveEvening,
        DomainChange.RunningOrder,
        DomainChange.Event,
        DomainChange.CalendarEntry,
        DomainChange.Act,
        DomainChange.ActKind,
        DomainChange.Group,
        DomainChange.Venue,
    }.ToFrozenSet();

    [Pure]
    public static bool TouchesTheStage(ChangeBatch batch) =>
        batch.IsEverything || batch.Changes.Any(StageChanges.Contains);

    [Pure]
    public static bool TouchesAMonitor(ChangeBatch batch) =>
        TouchesTheStage(batch) || batch.Changes.Contains(DomainChange.LiveMonitor);
}
