namespace Furria.Application.LiveDirection;

public sealed record CurrentLiveDetails
{
    public static readonly CurrentLiveDetails Nothing = new() { Live = null, NextToRun = null };

    public required CurrentLiveEveningDetails? Live { get; init; }

    public required LiveDirectionEventSummary? NextToRun { get; init; }
}
