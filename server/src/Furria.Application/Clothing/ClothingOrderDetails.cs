using Furria.Core.Clothing;

namespace Furria.Application.Clothing;

public sealed record ClothingOrderDetails
{
    public required int ClothingOrderId { get; init; }

    public required ClothingPerson? Person { get; init; }

    public required ClothingPerson? PlacedBy { get; init; }

    public required DateTimeOffset PlacedAt { get; init; }

    public required ClothingOrderStatus Status { get; init; }

    public required int TotalCents { get; init; }

    public required int PaidCents { get; init; }

    public required int OwedCents { get; init; }

    public required IReadOnlyList<ClothingPaymentSummary> Payments { get; init; }

    public required IReadOnlyList<ClothingOrderLineSummary> Lines { get; init; }
}
