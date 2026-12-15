using System.Diagnostics.Contracts;
using System.Globalization;
using System.Xml.Linq;

namespace Furria.Core.Clothing;

public static class PlotFile
{
    private const string XmlDeclaration = "<?xml version=\"1.0\" encoding=\"utf-8\"?>\n";

    public const string PrintLayerId = "druck";
    public const string FoilLayerPrefix = "foil-";
    public const string PrintLayerLabel = "Druck";

    private static readonly XNamespace Svg = "http://www.w3.org/2000/svg";
    private static readonly XNamespace Inkscape = "http://www.inkscape.org/namespaces/inkscape";

    [Pure]
    public static string SvgOf(
        string title,
        DesignArea area,
        IReadOnlyDictionary<int, PlotLogoArt> logos
    )
    {
        var root = new XElement(
            Svg + "svg",
            new XAttribute(XNamespace.Xmlns + "inkscape", Inkscape.NamespaceName),
            new XAttribute("width", $"{Number(area.MaxWidthMm)}mm"),
            new XAttribute("height", $"{Number(area.MaxHeightMm)}mm"),
            new XAttribute("viewBox", $"0 0 {Number(area.MaxWidthMm)} {Number(area.MaxHeightMm)}"),
            new XElement(Svg + "title", title)
        );
        foreach (var foil in FoilsOf(area, logos))
            root.Add(FoilLayerOf(foil, area, logos));

        var printed = area.Layers.Where(layer => IsPrinted(layer, logos)).ToList();
        if (printed.Count > 0)
            root.Add(PrintLayerOf(printed, logos));

        return XmlDeclaration + root.ToString(SaveOptions.DisableFormatting);
    }

    [Pure]
    public static string FoilLayerIdOf(int plotFoilId) => $"{FoilLayerPrefix}{plotFoilId}";

    [Pure]
    private static bool IsPrinted(DesignLayer layer, IReadOnlyDictionary<int, PlotLogoArt> logos) =>
        layer.Logo is { } logo
        && (layer.Foil is null || logos.GetValueOrDefault(logo.PrintLogoId)?.SvgMarkup is null);

    [Pure]
    private static IEnumerable<DesignFoil> FoilsOf(
        DesignArea area,
        IReadOnlyDictionary<int, PlotLogoArt> logos
    ) =>
        area
            .Layers.Where(layer => !IsPrinted(layer, logos))
            .Select(layer => layer.Foil)
            .OfType<DesignFoil>()
            .DistinctBy(foil => foil.PlotFoilId)
            .OrderBy(foil => foil.PlotFoilId);

    [Pure]
    private static XElement FoilLayerOf(
        DesignFoil foil,
        DesignArea area,
        IReadOnlyDictionary<int, PlotLogoArt> logos
    )
    {
        var layer = Layer(FoilLayerIdOf(foil.PlotFoilId), $"Folie: {foil.Name} ({foil.Material})");
        layer.Add(new XAttribute("fill", foil.ColourHex));
        foreach (
            var (designLayer, index) in area
                .Layers.Select((row, index) => (row, index))
                .Where(row =>
                    row.row.Foil?.PlotFoilId == foil.PlotFoilId && !IsPrinted(row.row, logos)
                )
        )
            layer.Add(CutShapeOf(designLayer, $"layer-{Text(index)}-", logos));
        return layer;
    }

    [Pure]
    private static XElement PrintLayerOf(
        IReadOnlyList<DesignLayer> printed,
        IReadOnlyDictionary<int, PlotLogoArt> logos
    )
    {
        var layer = Layer(PrintLayerId, PrintLayerLabel);
        foreach (var designLayer in printed)
            layer.Add(
                PrintedLogoOf(designLayer, logos.GetValueOrDefault(designLayer.Logo!.PrintLogoId))
            );
        return layer;
    }

    [Pure]
    private static XElement CutShapeOf(
        DesignLayer layer,
        string idPrefix,
        IReadOnlyDictionary<int, PlotLogoArt> logos
    )
    {
        if (
            layer.Logo is { } logo
            && logos.GetValueOrDefault(logo.PrintLogoId)?.SvgMarkup is { } markup
        )
            return Placed(layer, VectorLogoOf(layer, markup, idPrefix));

        return new XElement(
            Svg + "path",
            new XAttribute("transform", TransformOf(layer)),
            new XAttribute("d", layer.PathData ?? "")
        );
    }

    [Pure]
    private static XElement VectorLogoOf(DesignLayer layer, string markup, string idPrefix)
    {
        var source = XElement.Parse(markup);
        PlotLogoIds.Scope(source, idPrefix);
        var nested = new XElement(
            Svg + "svg",
            new XAttribute("width", Number(layer.BoxWidthMm ?? 0)),
            new XAttribute("height", Number(layer.BoxHeightMm ?? 0)),
            new XAttribute("preserveAspectRatio", "xMidYMid meet")
        );
        if (source.Attribute("viewBox") is { } viewBox)
            nested.Add(new XAttribute("viewBox", viewBox.Value));
        nested.Add(source.Nodes());
        return nested;
    }

    [Pure]
    private static XElement PrintedLogoOf(DesignLayer layer, PlotLogoArt? art)
    {
        var placed = Placed(layer, BoxOf(layer));
        placed.Add(new XElement(Svg + "title", $"{PrintLayerLabel}: {layer.Logo!.Name}"));
        if (art?.RasterFileName is { } fileName)
            placed.Add(
                new XElement(
                    Svg + "image",
                    new XAttribute("href", fileName),
                    new XAttribute("width", Number(layer.BoxWidthMm ?? 0)),
                    new XAttribute("height", Number(layer.BoxHeightMm ?? 0)),
                    new XAttribute("preserveAspectRatio", "xMidYMid meet")
                )
            );
        return placed;
    }

    [Pure]
    private static XElement BoxOf(DesignLayer layer) =>
        new(
            Svg + "rect",
            new XAttribute("width", Number(layer.BoxWidthMm ?? 0)),
            new XAttribute("height", Number(layer.BoxHeightMm ?? 0)),
            new XAttribute("fill", "none"),
            new XAttribute("stroke", "#000000"),
            new XAttribute("stroke-width", "0.3"),
            new XAttribute("stroke-dasharray", "2 1")
        );

    [Pure]
    private static XElement Placed(DesignLayer layer, XElement content) =>
        new(Svg + "g", new XAttribute("transform", TransformOf(layer)), content);

    [Pure]
    private static XElement Layer(string id, string label) =>
        new(
            Svg + "g",
            new XAttribute("id", id),
            new XAttribute(Inkscape + "groupmode", "layer"),
            new XAttribute(Inkscape + "label", label)
        );

    [Pure]
    private static string TransformOf(DesignLayer layer) =>
        $"translate({Number(layer.XMm)} {Number(layer.YMm)}) rotate({Exact(layer.RotationDeg)}) scale({Exact(layer.Scale)})";

    [Pure]
    private static string Number(double value) =>
        value.ToString("0.###", CultureInfo.InvariantCulture);

    [Pure]
    private static string Exact(double value) => value.ToString("R", CultureInfo.InvariantCulture);

    [Pure]
    private static string Text(int value) => value.ToString(CultureInfo.InvariantCulture);
}

public sealed record PlotLogoArt(string? SvgMarkup, string? RasterFileName);
