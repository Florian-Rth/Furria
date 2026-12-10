using System.Diagnostics.Contracts;

namespace Furria.Core.LiveDirection;

public static class LiveStateMachine
{
    private const int NotInOrder = -1;

    [Pure]
    public static LiveTransition Next(LiveState state, IReadOnlyList<int> order)
    {
        if (!state.IsLive || order.Count == 0)
            return LiveTransition.Unchanged(state);

        var following = StageIndexOf(state, order) + 1;

        return following < order.Count
            ? LiveTransition.MovedTo(new LiveState(LiveEveningPhase.OnStage, order[following]))
            : LiveTransition.MovedTo(new LiveState(LiveEveningPhase.Finished, state.StageActId));
    }

    [Pure]
    public static LiveTransition Back(LiveState state, IReadOnlyList<int> order)
    {
        if (!state.IsLive)
            return LiveTransition.MovedTo(Reopened(state));

        if (state.Phase == LiveEveningPhase.BeforeFirst)
            return LiveTransition.Withdrawn(state);

        var previous = StageIndexOf(state, order) - 1;

        return LiveTransition.MovedTo(
            previous >= 0
                ? new LiveState(LiveEveningPhase.OnStage, order[previous])
                : LiveState.Started
        );
    }

    [Pure]
    public static LiveTransition End(LiveState state) =>
        state.IsLive
            ? LiveTransition.MovedTo(new LiveState(LiveEveningPhase.EndedEarly, state.StageActId))
            : LiveTransition.Unchanged(state);

    [Pure]
    public static IReadOnlyList<LiveLine> LinesOf(LiveState state, IReadOnlyList<int> order)
    {
        var stageIndex = StageIndexOf(state, order);

        return
        [
            .. order.Select(
                (actId, index) => new LiveLine(actId, LineStateOf(state, index, stageIndex))
            ),
        ];
    }

    [Pure]
    public static IReadOnlyList<int> PlayedOf(LiveState state, IReadOnlyList<int> order) =>
        state.Phase == LiveEveningPhase.OnStage
            ? [.. order.Take(StageIndexOf(state, order) + 1)]
            : [];

    [Pure]
    private static LiveState Reopened(LiveState ended) =>
        ended.StageActId is { } stageActId
            ? new LiveState(LiveEveningPhase.OnStage, stageActId)
            : LiveState.Started;

    [Pure]
    private static int StageIndexOf(LiveState state, IReadOnlyList<int> order) =>
        state.StageActId is { } stageActId ? IndexOf(order, stageActId) : NotInOrder;

    [Pure]
    private static int IndexOf(IReadOnlyList<int> order, int actId)
    {
        for (var index = 0; index < order.Count; index++)
            if (order[index] == actId)
                return index;

        return NotInOrder;
    }

    [Pure]
    private static LiveLineState LineStateOf(LiveState state, int index, int stageIndex) =>
        state.Phase switch
        {
            LiveEveningPhase.Finished => LiveLineState.Done,
            LiveEveningPhase.EndedEarly => index <= stageIndex
                ? LiveLineState.Done
                : LiveLineState.Coming,
            _ => LiveLineStateOf(index, stageIndex),
        };

    [Pure]
    private static LiveLineState LiveLineStateOf(int index, int stageIndex)
    {
        if (index < stageIndex)
            return LiveLineState.Done;

        if (index == stageIndex)
            return LiveLineState.OnStage;

        return index == stageIndex + 1 ? LiveLineState.Next : LiveLineState.Coming;
    }
}
