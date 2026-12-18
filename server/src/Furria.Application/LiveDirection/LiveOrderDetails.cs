using Furria.Application.RunningOrders;

namespace Furria.Application.LiveDirection;

public sealed record LiveOrderDetails
{
    public required IReadOnlyDictionary<int, ActSummary> Acts { get; init; }

    public required IReadOnlyList<ActSummary> AddableActs { get; init; }

    public required LiveDirectionReviewDetails Review { get; init; }
}
