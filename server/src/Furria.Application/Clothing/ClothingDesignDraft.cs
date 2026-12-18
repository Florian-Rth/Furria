using Furria.Core.Clothing;

namespace Furria.Application.Clothing;

public sealed record ClothingDesignDraft
{
    public required int? PrintTemplateId { get; init; }

    public required IReadOnlyList<ClothingDesignAreaDraft> Areas { get; init; }
}

public sealed record ClothingDesignAreaDraft
{
    public required int PrintAreaId { get; init; }

    public required IReadOnlyList<ClothingDesignLayerDraft> Layers { get; init; }
}

public sealed record ClothingDesignLayerDraft
{
    public required DesignLayerKind Kind { get; init; }

    public required double XMm { get; init; }

    public required double YMm { get; init; }

    public required double RotationDeg { get; init; }

    public required double Scale { get; init; }

    public required int? PlotFoilId { get; init; }

    public required string? Text { get; init; }

    public required PlotFont? FontKey { get; init; }

    public required string? PathData { get; init; }

    public required int? PrintLogoId { get; init; }

    public required double? BoxWidthMm { get; init; }

    public required double? BoxHeightMm { get; init; }
}
