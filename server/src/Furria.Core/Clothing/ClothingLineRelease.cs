using System.Diagnostics.Contracts;

namespace Furria.Core.Clothing;

public static class ClothingLineRelease
{
    [Pure]
    public static IReadOnlySet<int> ReleasedLineIdsOf(
        IReadOnlyCollection<ClothingReleaseLine> orderLines,
        int paidCents
    )
    {
        var restCents = ClothingOrderMoney.TotalOf(
            orderLines.Select(line => (line.State, line.PriceCents))
        );
        var released = new HashSet<int>();
        foreach (
            var line in orderLines
                .Where(line => line.State == ClothingOrderLineState.Open)
                .OrderByDescending(line => line.ClothingOrderLineId)
        )
        {
            if (restCents - line.PriceCents < paidCents)
                continue;

            restCents -= line.PriceCents;
            released.Add(line.ClothingOrderLineId);
        }
        return released;
    }
}
