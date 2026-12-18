using Furria.Application.Media;
using Furria.Core.Clothing;

namespace Furria.Application.Clothing;

public sealed record ManagedClothingArticleSummary
{
    public required int ClothingArticleId { get; init; }

    public required string Name { get; init; }

    public required ClothingArticleKind Kind { get; init; }

    public required ClothingCategory Category { get; init; }

    public required ClothingSilhouette Silhouette { get; init; }

    public required int BasePriceCents { get; init; }

    public required ClothingAudience Audience { get; init; }

    public required IReadOnlyList<ClothingGroupSummary> Groups { get; init; }

    public required PictureDetails? FrontPhoto { get; init; }

    public required int VariantCount { get; init; }

    public required int ActiveVariantCount { get; init; }

    public required DateTimeOffset? ArchivedAt { get; init; }

    public required bool AudienceGone { get; init; }
}
