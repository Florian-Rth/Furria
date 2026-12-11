namespace Furria.Application.LiveDirection;

public sealed record LiveDirectionEventSummary
{
    public required int EventId { get; init; }

    public required string Title { get; init; }

    public required DateTimeOffset StartsAt { get; init; }

    public required LiveDirectionEventState State { get; init; }
}
