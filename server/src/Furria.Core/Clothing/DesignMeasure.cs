using System.Diagnostics.Contracts;

namespace Furria.Core.Clothing;

public static class DesignMeasure
{
    public const double ToleranceMm = 0.1;

    private const int MmPerCm = 10;
    private const int HeightDecimals = 2;

    [Pure]
    public static MmBox? BoundsOf(DesignLayer layer) =>
        layer.Kind == DesignLayerKind.Logo ? LogoBoundsOf(layer) : PathBoundsOf(layer);

    [Pure]
    public static double HeightOf(IEnumerable<MmBox> layerBounds) =>
        Math.Round(
            layerBounds.Aggregate((union, next) => union.Union(next)).Height,
            HeightDecimals,
            MidpointRounding.AwayFromZero
        );

    [Pure]
    public static int PriceCentsOf(double designHeightMm, int printRateCentsPerCm) =>
        printRateCentsPerCm * (int)Math.Ceiling(designHeightMm / MmPerCm);

    [Pure]
    private static MmBox? LogoBoundsOf(DesignLayer layer) =>
        layer.BoxWidthMm is > 0 and { } width && layer.BoxHeightMm is > 0 and { } height
            ? layer.TransformOf().BoundsOfBox(width, height)
            : null;

    [Pure]
    private static MmBox? PathBoundsOf(DesignLayer layer) =>
        layer.PathData is { } pathData && PlotPath.TryParse(pathData, out var path)
            ? path.BoundsUnder(layer.TransformOf())
            : null;
}
