namespace Furria.Application.Studio;

public sealed record UndoActVideoRemovalCommand
{
    public required int ActId { get; init; }

    public required int RemovalId { get; init; }
}
