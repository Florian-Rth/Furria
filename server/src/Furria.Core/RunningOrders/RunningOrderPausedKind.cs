namespace Furria.Core.RunningOrders;

public sealed class RunningOrderPausedKind
{
    public int CalendarEntryId { get; set; }

    public int ActKindId { get; set; }

    public RunningOrder? RunningOrder { get; set; }

    public ActKind? ActKind { get; set; }
}
