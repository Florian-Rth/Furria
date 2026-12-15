namespace Furria.Application.Clothing;

public sealed record ClothingVariantsCommand
{
    public required int ClothingArticleId { get; init; }

    public required uint Version { get; init; }

    public required IReadOnlyList<ClothingVariantSettings> Variants { get; init; }
}
