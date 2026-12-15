using System.Diagnostics.Contracts;

namespace Furria.Core.Clothing;

public sealed record DesignDigest
{
    public static readonly DesignDigest Empty = new() { Areas = [] };

    public required IReadOnlyList<DesignAreaDigest> Areas { get; init; }

    [Pure]
    public static DesignDigest Of(ClothingDesignDocument document) =>
        new() { Areas = [.. document.Areas.Select(AreaOf)] };

    [Pure]
    private static DesignAreaDigest AreaOf(DesignArea area) =>
        new()
        {
            PrintAreaId = area.PrintAreaId,
            Name = area.Name,
            Side = area.Side,
            Placement = area.Placement,
            DesignHeightMm = area.DesignHeightMm,
            PriceCents = area.PriceCents,
            Layers = [.. area.Layers.Select(LayerOf)],
        };

    [Pure]
    private static DesignLayerDigest LayerOf(DesignLayer layer) =>
        new()
        {
            Kind = layer.Kind,
            Text = layer.Text,
            FontKey = layer.FontKey,
            Foil = layer.Foil,
            Logo = layer.Logo,
        };
}

public sealed record DesignAreaDigest
{
    public required int PrintAreaId { get; init; }

    public required string Name { get; init; }

    public required PrintSide Side { get; init; }

    public required PrintPlacement Placement { get; init; }

    public required double DesignHeightMm { get; init; }

    public required int PriceCents { get; init; }

    public required IReadOnlyList<DesignLayerDigest> Layers { get; init; }
}

public sealed record DesignLayerDigest
{
    public required DesignLayerKind Kind { get; init; }

    public string? Text { get; init; }

    public PlotFont? FontKey { get; init; }

    public DesignFoil? Foil { get; init; }

    public DesignLogo? Logo { get; init; }
}
