using Furria.Core.Club;
using Furria.Core.RunningOrders;

namespace Furria.Core.LiveDirection;

public sealed class LiveEvening
{
    public int Id { get; set; }

    public int CalendarEntryId { get; set; }

    public bool IsTrial { get; set; }

    public int? StartedByAccountId { get; set; }

    public int? StageActId { get; set; }

    public LiveEveningPhase Phase { get; set; }

    public int Version { get; set; }

    public DateTimeOffset StartedAt { get; set; }

    public DateTimeOffset? EndedAt { get; set; }

    public CalendarEntry? CalendarEntry { get; set; }

    public Act? StageAct { get; set; }

    public ICollection<LiveEveningLine> Lines { get; set; } = [];
}
