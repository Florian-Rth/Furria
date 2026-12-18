using System.Diagnostics.Contracts;

namespace Furria.Core.Clothing;

public sealed record ClothingDesignDocument
{
    public static readonly ClothingDesignDocument Empty = new() { Areas = [] };

    public required IReadOnlyList<DesignArea> Areas { get; init; }

    [Pure]
    public ClothingDesignDocument WithoutTexts() =>
        this with
        {
            Areas =
            [
                .. Areas.Select(area =>
                    area with
                    {
                        Layers = [.. area.Layers.Select(layer => layer.WithoutText())],
                    }
                ),
            ],
        };
}

public sealed record DesignArea
{
    public required int PrintAreaId { get; init; }

    public required string Name { get; init; }

    public required PrintSide Side { get; init; }

    public required PrintPlacement Placement { get; init; }

    public required int MaxWidthMm { get; init; }

    public required int MaxHeightMm { get; init; }

    public required double DesignHeightMm { get; init; }

    public required int PriceCents { get; init; }

    public required IReadOnlyList<DesignLayer> Layers { get; init; }
}

public sealed record DesignLayer
{
    public required DesignLayerKind Kind { get; init; }

    public required double XMm { get; init; }

    public required double YMm { get; init; }

    public required double RotationDeg { get; init; }

    public required double Scale { get; init; }

    public DesignFoil? Foil { get; init; }

    public string? Text { get; init; }

    public PlotFont? FontKey { get; init; }

    public string? PathData { get; init; }

    public DesignLogo? Logo { get; init; }

    public double? BoxWidthMm { get; init; }

    public double? BoxHeightMm { get; init; }

    [Pure]
    public LayerTransform TransformOf() => new(XMm, YMm, RotationDeg, Scale);

    [Pure]
    public DesignLayer WithoutText() =>
        Kind == DesignLayerKind.Text ? this with { Text = null, PathData = null } : this;
}

public sealed record DesignFoil
{
    public required int PlotFoilId { get; init; }

    public required string Name { get; init; }

    public required string ColourHex { get; init; }

    public required PlotFoilMaterial Material { get; init; }
}

public sealed record DesignLogo
{
    public required int PrintLogoId { get; init; }

    public required string Name { get; init; }

    public required PrintLogoKind Kind { get; init; }
}
