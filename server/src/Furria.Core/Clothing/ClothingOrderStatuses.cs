using System.Diagnostics.Contracts;

namespace Furria.Core.Clothing;

public static class ClothingOrderStatuses
{
    [Pure]
    public static ClothingOrderStatus Of(IReadOnlyCollection<ClothingOrderLineFacts> lines)
    {
        var live = lines.Where(line => line.State != ClothingOrderLineState.Cancelled).ToList();
        if (live.Count == 0)
            return ClothingOrderStatus.Cancelled;

        var handedOut = live.Count(line => line.State == ClothingOrderLineState.HandedOut);
        if (handedOut == live.Count)
            return ClothingOrderStatus.PickedUp;
        if (handedOut > 0)
            return ClothingOrderStatus.PartlyPickedUp;

        var ready = live.Count(line => LineReadiness.IsReady(line.State, line.HoldsUnit));
        if (ready == live.Count)
            return ClothingOrderStatus.Ready;

        return ready > 0 ? ClothingOrderStatus.PartlyReady : ClothingOrderStatus.Ordered;
    }
}
