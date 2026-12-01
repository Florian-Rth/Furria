namespace Furria.Application.Studio;

public sealed record UndoActStepRemovalCommand
{
    public required int ActId { get; init; }

    public required int RemovalId { get; init; }
}
