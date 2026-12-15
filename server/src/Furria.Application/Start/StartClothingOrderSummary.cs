using Furria.Core.Clothing;

namespace Furria.Application.Start;

public sealed record StartClothingOrderSummary
{
    public required int ClothingOrderId { get; init; }

    public required DateTimeOffset PlacedAt { get; init; }

    public required ClothingOrderStatus Status { get; init; }

    public required int ReadyLineCount { get; init; }

    public required int OwedCents { get; init; }
}
