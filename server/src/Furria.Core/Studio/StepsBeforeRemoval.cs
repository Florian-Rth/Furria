namespace Furria.Core.Studio;

public sealed record StepsBeforeRemoval(IReadOnlyList<StepSnapshot> Steps)
{
    public static readonly StepsBeforeRemoval Empty = new([]);
}
