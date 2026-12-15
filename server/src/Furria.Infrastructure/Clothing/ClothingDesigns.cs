using System.Diagnostics.Contracts;
using Furria.Application.Clothing;
using Furria.Core.Clothing;

namespace Furria.Infrastructure.Clothing;

internal static class ClothingDesigns
{
    [Pure]
    public static ClothingDesignSummary SummaryOf(
        int clothingDesignId,
        string? templateName,
        DesignDigest summary
    ) =>
        new()
        {
            ClothingDesignId = clothingDesignId,
            TemplateName = templateName,
            Areas = [.. summary.Areas.Select(AreaOf)],
        };

    [Pure]
    private static ClothingDesignAreaSummary AreaOf(DesignAreaDigest area) =>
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
    private static ClothingDesignLayerSummary LayerOf(DesignLayerDigest layer) =>
        new()
        {
            Kind = layer.Kind,
            Text = layer.Text,
            FontKey = layer.FontKey,
            Foil = layer.Foil,
            Logo = layer.Logo,
        };
}
