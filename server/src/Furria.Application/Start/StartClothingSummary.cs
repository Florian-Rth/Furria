namespace Furria.Application.Start;

public sealed record StartClothingSummary
{
    public required IReadOnlyList<StartClothingOrderSummary> ReadyOrders { get; init; }

    public required int OpenOrderCount { get; init; }

    public required int OpenLoanCount { get; init; }
}
