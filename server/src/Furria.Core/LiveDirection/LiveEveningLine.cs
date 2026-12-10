using Furria.Core.RunningOrders;

namespace Furria.Core.LiveDirection;

public sealed class LiveEveningLine
{
    public int LiveEveningId { get; set; }

    public int ActId { get; set; }

    public int Position { get; set; }

    public LiveEvening? LiveEvening { get; set; }

    public Act? Act { get; set; }
}
