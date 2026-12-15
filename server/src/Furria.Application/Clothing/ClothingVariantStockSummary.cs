namespace Furria.Application.Clothing;

public sealed record ClothingVariantStockSummary
{
    public required int ClothingVariantId { get; init; }

    public required string ColourName { get; init; }

    public required string ColourHex { get; init; }

    public required string Size { get; init; }

    public required bool IsActive { get; init; }

    public required int OnHand { get; init; }

    public required int Reserved { get; init; }

    public required int Free { get; init; }

    public required int Waiting { get; init; }

    public required int InBatch { get; init; }
}
