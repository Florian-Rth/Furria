using Furria.Core.LiveDirection;
using Furria.Core.RunningOrders;

namespace Furria.Infrastructure.LiveDirection;

public sealed class OutboxLivePush
{
    public long Id { get; set; }

    public int LiveEveningId { get; set; }

    public LivePushKind Kind { get; set; }

    public int? ActId { get; set; }

    public int? NumberBefore { get; set; }

    public DateTimeOffset DueAt { get; set; }

    public LiveEvening? LiveEvening { get; set; }

    public Act? Act { get; set; }
}
