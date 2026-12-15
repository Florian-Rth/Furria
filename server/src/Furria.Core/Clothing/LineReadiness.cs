using System.Diagnostics.Contracts;
using System.Linq.Expressions;

namespace Furria.Core.Clothing;

public static class LineReadiness
{
    public static readonly Expression<Func<ClothingOrderLine, bool>> ReadyLine = line =>
        line.State == ClothingOrderLineState.Open
        && line.HoldsUnit
        && (line.ClothingDesignId == null || line.PrintedAt != null);

    [Pure]
    public static bool IsReady(ClothingOrderLineFacts line) =>
        line.State == ClothingOrderLineState.Open && line.HoldsUnit && !line.AwaitsPrint;

    [Pure]
    public static bool IsReady(ClothingOrderLine line) =>
        IsReady(
            new ClothingOrderLineFacts(
                line.State,
                line.HoldsUnit,
                (line.ClothingDesignId is not null || line.Design is not null)
                    && line.PrintedAt is null
            )
        );

    [Pure]
    public static bool AwaitsPrint(int? clothingDesignId, DateTimeOffset? printedAt) =>
        clothingDesignId is not null && printedAt is null;

    [Pure]
    public static bool IsCancellableByMember(
        ClothingOrderLineFacts line,
        DateTimeOffset? plotStartedAt,
        DateTimeOffset? batchDeadline,
        DateTimeOffset now
    ) =>
        line.State == ClothingOrderLineState.Open
        && !IsReady(line)
        && plotStartedAt is null
        && (batchDeadline is null || now < batchDeadline);

    public static void Settle(ClothingOrderLine line, DateTimeOffset now)
    {
        if (IsReady(line) && line.ReadyAt is null)
            line.ReadyAt = now;
    }

    public static void Unsettle(ClothingOrderLine line)
    {
        if (!IsReady(line))
            line.ReadyAt = null;
    }
}
