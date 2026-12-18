using System.Linq.Expressions;
using Furria.Core.Clothing;

namespace Furria.Infrastructure.Clothing;

public static class ClothingOrderFilters
{
    public static readonly Expression<Func<ClothingOrderLine, bool>> IsWaitingLine = line =>
        line.State == ClothingOrderLineState.Open
        && (line.Supply == ClothingSupply.Waiting || line.Supply == ClothingSupply.Batch);

    public static readonly Expression<Func<ClothingOrderLine, bool>> IsLineToPrint = line =>
        line.State == ClothingOrderLineState.Open
        && line.HoldsUnit
        && line.ClothingDesignId != null
        && line.PrintedAt == null;

    public static readonly Expression<Func<ClothingOrder, bool>> IsOpen = order =>
        order.Lines.Any(line => line.State == ClothingOrderLineState.Open)
        || order
            .Lines.Where(line => line.State != ClothingOrderLineState.Cancelled)
            .Sum(line => line.UnitPriceCents + line.PrintPriceCents)
            > order
                .Payments.Where(payment => payment.UndoneAt == null)
                .Sum(payment => payment.AmountCents);
}
