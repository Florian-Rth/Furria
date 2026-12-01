namespace Furria.Application.Studio;

public sealed record RemoveActStepsCommand
{
    public required int ActId { get; init; }

    public required IReadOnlyList<int> StepIds { get; init; }
}
