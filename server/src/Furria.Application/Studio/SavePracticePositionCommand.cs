namespace Furria.Application.Studio;

public sealed record SavePracticePositionCommand
{
    public required int ActId { get; init; }

    public required int StepId { get; init; }
}
