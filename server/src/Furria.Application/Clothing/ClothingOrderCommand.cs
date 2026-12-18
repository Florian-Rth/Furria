namespace Furria.Application.Clothing;

public sealed record ClothingOrderCommand
{
    public required int PersonId { get; init; }

    public required Guid RequestKey { get; init; }

    public required IReadOnlyList<ClothingOrderItem> Items { get; init; }
}

public sealed record ClothingOrderItem(
    int ClothingVariantId,
    int Quantity,
    ClothingDesignDraft? Design = null,
    int? ExpectedPrintPriceCents = null
);
