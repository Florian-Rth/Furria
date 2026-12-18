namespace Furria.Application.Clothing;

public sealed record ClothingArticleStockDetails
{
    public required int ClothingArticleId { get; init; }

    public required string Name { get; init; }

    public required IReadOnlyList<ClothingVariantStockSummary> Variants { get; init; }
}
