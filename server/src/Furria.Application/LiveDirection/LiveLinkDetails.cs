namespace Furria.Application.LiveDirection;

public sealed record LiveLinkDetails
{
    public static readonly LiveLinkDetails EventsList = new()
    {
        Target = LiveLinkTarget.EventsList,
        EventPath = null,
    };

    public required LiveLinkTarget Target { get; init; }

    public required string? EventPath { get; init; }
}
