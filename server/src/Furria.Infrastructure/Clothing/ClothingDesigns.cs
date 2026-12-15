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
        ClothingDesignDocument document
    ) =>
        new()
        {
            ClothingDesignId = clothingDesignId,
            TemplateName = templateName,
            Areas = [.. document.Areas.Select(AreaOf)],
        };

    [Pure]
    private static ClothingDesignAreaSummary AreaOf(DesignArea area) =>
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
    private static ClothingDesignLayerSummary LayerOf(DesignLayer layer) =>
        new()
        {
            Kind = layer.Kind,
            Text = layer.Text,
            FontKey = layer.FontKey,
            Foil = layer.Foil,
            Logo = layer.Logo,
        };
}
