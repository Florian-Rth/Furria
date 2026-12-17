using Furria.Application.Media;
using Furria.Core.Clothing;

namespace Furria.Application.Clothing;

public sealed record ClothingShopArticleDetails
{
    public required int ClothingArticleId { get; init; }

    public required string Name { get; init; }

    public required ClothingArticleKind Kind { get; init; }

    public required ClothingCategory Category { get; init; }

    public required ClothingSilhouette Silhouette { get; init; }

    public required int BasePriceCents { get; init; }

    public required bool IsPersonalisable { get; init; }

    public required bool IsPersonalisationOffered { get; init; }

    public required PictureDetails? FrontPhoto { get; init; }

    public required PictureDetails? BackPhoto { get; init; }

    public required IReadOnlyList<ClothingGroupSummary> ForGroups { get; init; }

    public required bool HoldsOpenLoan { get; init; }

    public required ClothingShopBatchFact? Batch { get; init; }

    public required IReadOnlyList<ClothingShopVariantSummary> Variants { get; init; }

    public required IReadOnlyList<PrintAreaSummary> PrintAreas { get; init; }

    public required IReadOnlyList<PrintTemplateSummary> Templates { get; init; }

    public required IReadOnlyList<PrintLogoSummary> FixedLogos { get; init; }

    public required IReadOnlyList<ClothingGroupSummary> OwnGroups { get; init; }

    public required IReadOnlyList<ClothingShopFoilSummary> Foils { get; init; }

    public required IReadOnlyList<PlotFont> PlotFonts { get; init; }
}
