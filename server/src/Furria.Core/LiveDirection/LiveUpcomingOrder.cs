using System.Diagnostics.Contracts;
using Furria.Core.RunningOrders;

namespace Furria.Core.LiveDirection;

public static class LiveUpcomingOrder
{
    private const int SmallestBlock = 2;

    [Pure]
    public static LiveUpcomingProblem? ProblemOf(
        IReadOnlyList<int> played,
        IReadOnlyList<int> upcoming
    ) =>
        upcoming.Distinct().Count() != upcoming.Count ? LiveUpcomingProblem.DuplicateAct
        : upcoming.Any(played.Contains) ? LiveUpcomingProblem.PlayedAct
        : null;

    [Pure]
    public static IReadOnlyList<RunningOrderLineDraft> LayoutOf(
        IReadOnlyList<RunningOrderLineDraft> current,
        IReadOnlyList<int> order
    )
    {
        var positions = order
            .Select((actId, position) => (actId, position))
            .ToDictionary(placed => placed.actId, placed => placed.position);
        var known = current.Select(ActIdOf).ToHashSet();
        IReadOnlyList<RunningOrderLineDraft> placed =
        [
            .. current.Select(line =>
                Placed(line, positions.TryGetValue(ActIdOf(line), out var at) ? at : null)
            ),
            .. order
                .Where(actId => !known.Contains(actId))
                .Select(actId => Added(actId, positions[actId])),
        ];
        var brokenBlocks = BrokenBlocksOf(placed);

        return
        [
            .. placed.Select(line =>
                line.BlockKey is { } blockKey && brokenBlocks.Contains(blockKey)
                    ? line with
                    {
                        BlockKey = null,
                    }
                    : line
            ),
        ];
    }

    [Pure]
    private static RunningOrderLineDraft Placed(RunningOrderLineDraft line, int? position) =>
        position is null
            ? line with
            {
                Position = null,
                IsPinned = false,
                BlockKey = null,
            }
            : line with
            {
                Position = position,
            };

    [Pure]
    private static RunningOrderLineDraft Added(int actId, int position) =>
        new()
        {
            Key = LineKey.OfAct(actId),
            Position = position,
            IsPinned = false,
            BlockKey = null,
        };

    [Pure]
    private static IReadOnlySet<int> BrokenBlocksOf(IReadOnlyList<RunningOrderLineDraft> lines) =>
        lines
            .Where(line => line.BlockKey is not null)
            .GroupBy(line => line.BlockKey!.Value)
            .Where(block => !IsWhole([.. block.Select(line => line.Position!.Value)]))
            .Select(block => block.Key)
            .ToHashSet();

    [Pure]
    private static bool IsWhole(IReadOnlyList<int> positions) =>
        positions.Count >= SmallestBlock
        && positions.Max() - positions.Min() == positions.Count - 1;

    [Pure]
    private static int ActIdOf(RunningOrderLineDraft line) => line.Key.ActId!.Value;
}
