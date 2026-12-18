using System.Diagnostics.Contracts;
using Furria.Application.Clothing;
using Furria.Core.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed record ClothingDesignDto
{
    public required int ClothingDesignId { get; init; }

    public required string? TemplateName { get; init; }

    public required IReadOnlyList<ClothingDesignAreaDto> Areas { get; init; }

    [Pure]
    internal static ClothingDesignDto? From(ClothingDesignSummary? design) =>
        design is null
            ? null
            : new()
            {
                ClothingDesignId = design.ClothingDesignId,
                TemplateName = design.TemplateName,
                Areas = [.. design.Areas.Select(ClothingDesignAreaDto.From)],
            };
}

public sealed record ClothingDesignAreaDto
{
    public required int PrintAreaId { get; init; }

    public required string Name { get; init; }

    public required PrintSide Side { get; init; }

    public required PrintPlacement Placement { get; init; }

    public required double DesignHeightMm { get; init; }

    public required int PriceCents { get; init; }

    public required IReadOnlyList<ClothingDesignLayerDto> Layers { get; init; }

    [Pure]
    internal static ClothingDesignAreaDto From(ClothingDesignAreaSummary area) =>
        new()
        {
            PrintAreaId = area.PrintAreaId,
            Name = area.Name,
            Side = area.Side,
            Placement = area.Placement,
            DesignHeightMm = area.DesignHeightMm,
            PriceCents = area.PriceCents,
            Layers = [.. area.Layers.Select(ClothingDesignLayerDto.From)],
        };
}

public sealed record ClothingDesignLayerDto
{
    public required DesignLayerKind Kind { get; init; }

    public required string? Text { get; init; }

    public required PlotFont? FontKey { get; init; }

    public required ClothingDesignFoilDto? Foil { get; init; }

    public required ClothingDesignLogoDto? Logo { get; init; }

    [Pure]
    internal static ClothingDesignLayerDto From(ClothingDesignLayerSummary layer) =>
        new()
        {
            Kind = layer.Kind,
            Text = layer.Text,
            FontKey = layer.FontKey,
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
                }
                : null,
        };
}

public sealed record ClothingDesignFoilDto
{
    public required int PlotFoilId { get; init; }

    public required string Name { get; init; }

    public required string ColourHex { get; init; }

    public required PlotFoilMaterial Material { get; init; }
}

public sealed record ClothingDesignLogoDto
{
    public required int PrintLogoId { get; init; }

    public required string Name { get; init; }

    public required PrintLogoKind Kind { get; init; }
}
