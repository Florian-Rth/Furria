using Furria.Application.Media;
using Furria.Core.Clothing;

namespace Furria.Application.Clothing;

public sealed record ClothingOrderLineSummary
{
    public required int ClothingOrderLineId { get; init; }

    public required int ClothingArticleId { get; init; }

    public required string ArticleName { get; init; }

    public required ClothingArticleKind Kind { get; init; }

    public required ClothingSilhouette Silhouette { get; init; }

    public required PictureDetails? FrontPhoto { get; init; }

    public required int ClothingVariantId { get; init; }

    public required string ColourName { get; init; }

    public required string ColourHex { get; init; }

    public required string Size { get; init; }

    public required int UnitPriceCents { get; init; }

    public required int PrintPriceCents { get; init; }

    public required ClothingDesignSummary? Design { get; init; }

    public required DateTimeOffset? PlotStartedAt { get; init; }

    public required DateTimeOffset? PrintedAt { get; init; }

    public required ClothingSupply Supply { get; init; }

    public required ClothingOrderLineState State { get; init; }

    public required bool IsReady { get; init; }

    public required bool IsCancellableByMember { get; init; }

    public required DateTimeOffset? ReadyAt { get; init; }

    public required DateTimeOffset? CancelledAt { get; init; }

    public required ClothingPerson? CancelledBy { get; init; }

    public required DateTimeOffset? HandedOutAt { get; init; }

    public required ClothingPerson? HandedOutBy { get; init; }
}
