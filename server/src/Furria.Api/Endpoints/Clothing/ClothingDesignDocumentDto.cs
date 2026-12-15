using System.Diagnostics.Contracts;
using Furria.Api.Media;
using Furria.Application.Clothing;
using Furria.Core.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed record ClothingDesignDocumentDto
{
    public required int ClothingDesignId { get; init; }

    public required string? TemplateName { get; init; }

    public required int PrintPriceCents { get; init; }

    public required IReadOnlyList<ClothingDesignDocumentAreaDto> Areas { get; init; }

    [Pure]
    internal static ClothingDesignDocumentDto From(ClothingDesignDetails design) =>
        new()
        {
            ClothingDesignId = design.ClothingDesignId,
            TemplateName = design.TemplateName,
            PrintPriceCents = design.PrintPriceCents,
            Areas = [.. design.Areas.Select(ClothingDesignDocumentAreaDto.From)],
        };
}

public sealed record ClothingDesignDocumentAreaDto
{
    public required int PrintAreaId { get; init; }

    public required string Name { get; init; }

    public required PrintSide Side { get; init; }

    public required PrintPlacement Placement { get; init; }

    public required int MaxWidthMm { get; init; }

    public required int MaxHeightMm { get; init; }

    public required double DesignHeightMm { get; init; }

    public required int PriceCents { get; init; }

    public required IReadOnlyList<ClothingDesignDocumentLayerDto> Layers { get; init; }

    [Pure]
    internal static ClothingDesignDocumentAreaDto From(ClothingDesignAreaDetails area) =>
        new()
        {
            PrintAreaId = area.PrintAreaId,
            Name = area.Name,
            Side = area.Side,
            Placement = area.Placement,
            MaxWidthMm = area.MaxWidthMm,
            MaxHeightMm = area.MaxHeightMm,
            DesignHeightMm = area.DesignHeightMm,
            PriceCents = area.PriceCents,
            Layers = [.. area.Layers.Select(ClothingDesignDocumentLayerDto.From)],
        };
}

public sealed record ClothingDesignDocumentLayerDto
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

    public required ClothingDesignFoilDto? Foil { get; init; }

    public required ClothingDesignDocumentLogoDto? Logo { get; init; }

    [Pure]
    internal static ClothingDesignDocumentLayerDto From(ClothingDesignLayerDetails layer) =>
        new()
        {
            Kind = layer.Kind,
            XMm = layer.XMm,
            YMm = layer.YMm,
            RotationDeg = layer.RotationDeg,
            Scale = layer.Scale,
            PlotFoilId = layer.Foil?.PlotFoilId,
            Text = layer.Text,
            FontKey = layer.FontKey,
            PathData = layer.PathData,
            PrintLogoId = layer.Logo?.PrintLogoId,
            BoxWidthMm = layer.BoxWidthMm,
            BoxHeightMm = layer.BoxHeightMm,
            Foil = layer.Foil is { } foil
                ? new()
                {
                    PlotFoilId = foil.PlotFoilId,
                    Name = foil.Name,
                    ColourHex = foil.ColourHex,
                    Material = foil.Material,
                }
                : null,
            Logo = layer.Logo is { } logo
                ? new()
                {
                    PrintLogoId = logo.PrintLogoId,
                    Name = logo.Name,
                    Kind = logo.Kind,
                    SvgMarkup = logo.SvgMarkup,
                    Image = PictureDto.From(logo.Image),
                }
                : null,
        };
}

public sealed record ClothingDesignDocumentLogoDto
{
    public required int PrintLogoId { get; init; }

    public required string Name { get; init; }

    public required PrintLogoKind Kind { get; init; }

    public required string? SvgMarkup { get; init; }

    public required PictureDto? Image { get; init; }
}
