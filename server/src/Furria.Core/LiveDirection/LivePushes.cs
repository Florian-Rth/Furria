using System.Diagnostics.Contracts;

namespace Furria.Core.LiveDirection;

public static class LivePushes
{
    public static readonly TimeSpan Wait = TimeSpan.FromSeconds(10);

    [Pure]
    public static int? CalledActOf(LiveState state, IReadOnlyList<int> order) =>
        state.Phase switch
        {
            LiveEveningPhase.BeforeFirst => order.Count > 0 ? order[0] : null,
            LiveEveningPhase.OnStage => FollowingActOf(state, order),
            _ => null,
        };

    [Pure]
    public static int? NumberOf(IReadOnlyList<int> order, int actId)
    {
        for (var index = 0; index < order.Count; index++)
            if (order[index] == actId)
                return index + 1;

        return null;
    }

    [Pure]
    public static IReadOnlyList<LiveNumberChange> NumberChangesOf(
        IReadOnlyList<int> before,
        IReadOnlyList<int> after
    ) =>
        [
            .. before
                .Union(after)
                .Where(actId => NumberOf(before, actId) != NumberOf(after, actId))
                .Select(actId => new LiveNumberChange(actId, NumberOf(before, actId))),
        ];

    [Pure]
    public static bool IsOrderChangeTrue(
        LiveState state,
        IReadOnlyList<int> order,
        LiveNumberChange change
    ) =>
        NumberOf(order, change.ActId) != change.NumberBefore
        && !LiveStateMachine.PlayedOf(state, order).Contains(change.ActId);

    [Pure]
    private static int? FollowingActOf(LiveState state, IReadOnlyList<int> order)
    {
        if (state.StageActId is not { } stageActId || NumberOf(order, stageActId) is not { } number)
            return null;

        return number < order.Count ? order[number] : null;
    }
}
