using Furria.Core.RunningOrders;

namespace Furria.Core.LiveDirection;

public sealed class LiveCall
{
    public int LiveEveningId { get; set; }

    public int ActId { get; set; }

    public DateTimeOffset CalledAt { get; set; }

    public LiveEvening? LiveEvening { get; set; }

    public Act? Act { get; set; }
}
