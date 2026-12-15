using Furria.Application.Media;
using Furria.Core.Clothing;

namespace Furria.Application.Clothing;

public sealed record ManagedClothingArticleDetails
{
    public required int ClothingArticleId { get; init; }

    public required string Name { get; init; }

    public required ClothingArticleKind Kind { get; init; }

    public required ClothingCategory Category { get; init; }

    public required int BasePriceCents { get; init; }

    public required ClothingSilhouette Silhouette { get; init; }

    public required bool IsPersonalisable { get; init; }

    public required ClothingAudience Audience { get; init; }

    public required IReadOnlyList<ClothingGroupSummary> Groups { get; init; }

    public required PictureEditingDetails? FrontPhoto { get; init; }

    public required PictureEditingDetails? BackPhoto { get; init; }

    public required IReadOnlyList<ManagedClothingVariantDetails> Variants { get; init; }

    public required DateTimeOffset? ArchivedAt { get; init; }

    public required bool AudienceGone { get; init; }

    public required int VariantsVersion { get; init; }

    public required IReadOnlyList<PrintAreaSummary> PrintAreas { get; init; }
}
