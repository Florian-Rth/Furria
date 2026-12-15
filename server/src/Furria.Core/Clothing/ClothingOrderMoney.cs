using System.Diagnostics.Contracts;

namespace Furria.Core.Clothing;

public static class ClothingOrderMoney
{
    [Pure]
    public static int TotalOf(IEnumerable<(ClothingOrderLineState State, int PriceCents)> lines) =>
        lines
            .Where(line => line.State != ClothingOrderLineState.Cancelled)
            .Sum(line => line.PriceCents);

    [Pure]
    public static int PaidOf(IEnumerable<(int AmountCents, DateTimeOffset? UndoneAt)> payments) =>
        payments.Where(payment => payment.UndoneAt is null).Sum(payment => payment.AmountCents);

    [Pure]
    public static int OwedOf(int totalCents, int paidCents) => Math.Max(0, totalCents - paidCents);
}
