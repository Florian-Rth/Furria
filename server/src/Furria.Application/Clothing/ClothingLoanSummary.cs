using Furria.Application.Media;
using Furria.Core.Clothing;

namespace Furria.Application.Clothing;

public sealed record ClothingLoanSummary
{
    public required int ClothingLoanId { get; init; }

    public required ClothingPerson? Holder { get; init; }

    public required int ClothingArticleId { get; init; }

    public required string ArticleName { get; init; }

    public required ClothingSilhouette Silhouette { get; init; }

    public required PictureDetails? FrontPhoto { get; init; }

    public required int ClothingVariantId { get; init; }

    public required string ColourName { get; init; }

    public required string ColourHex { get; init; }

    public required string Size { get; init; }

    public required DateOnly SinceOn { get; init; }

    public required int? ClothingOrderLineId { get; init; }

    public required bool HolderIsActiveInClub { get; init; }

    public required bool IsToTakeBack { get; init; }
}
