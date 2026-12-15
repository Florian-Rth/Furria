namespace Furria.Application.Clothing;

public sealed record ClothingStockCommand
{
    public required int ClothingVariantId { get; init; }

    public required int Quantity { get; init; }

    public required int? ByPersonId { get; init; }
}
