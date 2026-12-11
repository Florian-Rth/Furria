using Furria.Application.RunningOrders;

namespace Furria.Application.LiveDirection;

public sealed record LiveDirectionEventDetails
{
    public required int EventId { get; init; }

    public required string Title { get; init; }

    public required DateTimeOffset StartsAt { get; init; }

    public required LiveDirectionEventState State { get; init; }

    public required LiveEveningDetails? Evening { get; init; }

    public required IReadOnlyList<LiveDirectionLineDetails> Lines { get; init; }

    public required IReadOnlyList<RunningOrderActDetails> AddableActs { get; init; }

    public required LiveDirectionReviewDetails Review { get; init; }

    public required IReadOnlyList<LiveWaitingPushDetails> WaitingPushes { get; init; }

    public required IReadOnlyList<LiveMonitorDetails> Monitors { get; init; }
}
