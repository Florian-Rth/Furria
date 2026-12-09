namespace Furria.Application.Events;

public sealed record CreateEventCommand
{
    public required EventFactsCommand Facts { get; init; }

    public required bool IsDressRehearsal { get; init; }
}
