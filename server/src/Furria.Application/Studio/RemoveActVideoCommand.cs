namespace Furria.Application.Studio;

public sealed record RemoveActVideoCommand
{
    public required int ActId { get; init; }

    public required int VideoId { get; init; }
}
