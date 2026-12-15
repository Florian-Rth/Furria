using System.Diagnostics.Contracts;
using System.Linq.Expressions;

namespace Furria.Core.Clothing;

public static class LineReadiness
{
    public static readonly Expression<Func<ClothingOrderLine, bool>> ReadyLine = line =>
        line.State == ClothingOrderLineState.Open && line.HoldsUnit;

    [Pure]
    public static bool IsReady(ClothingOrderLineState state, bool holdsUnit) =>
        IsReady(new ClothingOrderLine { State = state, HoldsUnit = holdsUnit });

    [Pure]
    public static bool IsReady(ClothingOrderLine line) => CompiledReadyLine.Of(line);

    [Pure]
    public static bool IsCancellableByMember(
        ClothingOrderLineState state,
        bool holdsUnit,
        DateTimeOffset? batchDeadline,
        DateTimeOffset now
    ) =>
        state == ClothingOrderLineState.Open
        && !IsReady(state, holdsUnit)
        && (batchDeadline is null || now < batchDeadline);

    public static void Settle(ClothingOrderLine line, DateTimeOffset now)
    {
        if (IsReady(line) && line.ReadyAt is null)
            line.ReadyAt = now;
    }

    private static class CompiledReadyLine
    {
        public static readonly Func<ClothingOrderLine, bool> Of = ReadyLine.Compile();
    }
}
