using Furria.Core.Clothing;

namespace Furria.Application.Clothing;

public sealed record ClothingArticleSettings
{
    public required string Name { get; init; }

    public required ClothingArticleKind Kind { get; init; }

    public required ClothingCategory Category { get; init; }

    public required int BasePriceCents { get; init; }

    public required ClothingSilhouette Silhouette { get; init; }

    public required bool IsPersonalisable { get; init; }

    public required ClothingAudience Audience { get; init; }

    public required IReadOnlyList<int> GroupIds { get; init; }
}
