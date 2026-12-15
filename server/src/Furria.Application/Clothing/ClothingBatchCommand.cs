namespace Furria.Application.Clothing;

public sealed record ClothingBatchCommand
{
    public required string Title { get; init; }

    public required DateTimeOffset OrderDeadline { get; init; }

    public required string? ExpectedDeliveryText { get; init; }

    public required IReadOnlyList<int> ClothingArticleIds { get; init; }

    public required IReadOnlyList<ClothingBatchQuantity> StockQuantities { get; init; }
}

public sealed record ClothingBatchQuantity(int ClothingVariantId, int Quantity);
