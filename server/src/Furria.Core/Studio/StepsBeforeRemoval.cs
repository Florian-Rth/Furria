namespace Furria.Core.Studio;

public sealed record StepsBeforeRemoval(
    IReadOnlyList<StepSnapshot> Steps,
    IReadOnlyList<PartSnapshot> Parts
)
{
    public static readonly StepsBeforeRemoval Empty = new([], []);
}
