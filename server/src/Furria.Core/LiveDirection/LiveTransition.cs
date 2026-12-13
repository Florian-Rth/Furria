namespace Furria.Core.LiveDirection;

public sealed record LiveTransition(LiveTransitionKind Kind, LiveState State)
{
    public static LiveTransition MovedTo(LiveState state) => new(LiveTransitionKind.Moved, state);

    public static LiveTransition Unchanged(LiveState state) =>
        new(LiveTransitionKind.Unchanged, state);

    public static LiveTransition Withdrawn(LiveState state) =>
        new(LiveTransitionKind.Withdrawn, state);
}
