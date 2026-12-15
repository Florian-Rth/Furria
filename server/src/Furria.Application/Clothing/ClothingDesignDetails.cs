using Furria.Application.Media;
using Furria.Core.Clothing;

namespace Furria.Application.Clothing;

public sealed record ClothingDesignDetails
{
    public required int ClothingDesignId { get; init; }

    public required string? TemplateName { get; init; }

    public required int PrintPriceCents { get; init; }

    public required IReadOnlyList<ClothingDesignAreaDetails> Areas { get; init; }
}

public sealed record ClothingDesignAreaDetails
{
    public required int PrintAreaId { get; init; }

    public required string Name { get; init; }

    public required PrintSide Side { get; init; }

    public required PrintPlacement Placement { get; init; }

    public required int MaxWidthMm { get; init; }

    public required int MaxHeightMm { get; init; }

    public required double DesignHeightMm { get; init; }

    public required int PriceCents { get; init; }

    public required IReadOnlyList<ClothingDesignLayerDetails> Layers { get; init; }
}

public sealed record ClothingDesignLayerDetails
{
    public required DesignLayerKind Kind { get; init; }

    public required double XMm { get; init; }

    public required double YMm { get; init; }

    public required double RotationDeg { get; init; }

    public required double Scale { get; init; }

    public required DesignFoil? Foil { get; init; }

    public required string? Text { get; init; }

    public required PlotFont? FontKey { get; init; }

    public required string? PathData { get; init; }

    public required ClothingDesignLogoDetails? Logo { get; init; }

    public required double? BoxWidthMm { get; init; }

    public required double? BoxHeightMm { get; init; }
}

public sealed record ClothingDesignLogoDetails
{
    public required int PrintLogoId { get; init; }

    public required string Name { get; init; }

    public required PrintLogoKind Kind { get; init; }

    public required string? SvgMarkup { get; init; }

    public required PictureDetails? Image { get; init; }
}
