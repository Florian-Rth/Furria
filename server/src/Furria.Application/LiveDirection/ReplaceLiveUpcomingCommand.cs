namespace Furria.Application.LiveDirection;

public sealed record ReplaceLiveUpcomingCommand
{
    public required int LiveEveningId { get; init; }

    public required int Version { get; init; }

    public required IReadOnlyList<int> ActIds { get; init; }
}
