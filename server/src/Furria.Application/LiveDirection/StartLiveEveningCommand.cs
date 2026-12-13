namespace Furria.Application.LiveDirection;

public sealed record StartLiveEveningCommand
{
    public required int EventId { get; init; }

    public required bool IsTrial { get; init; }

    public required int? StartedByAccountId { get; init; }
}
