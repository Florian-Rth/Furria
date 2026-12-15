using Furria.Core.Clothing;

namespace Furria.Application.Clothing;

public sealed record ClothingShopFoilSummary
{
    public required int PlotFoilId { get; init; }

    public required string Name { get; init; }

    public required string ColourHex { get; init; }

    public required PlotFoilMaterial Material { get; init; }
}
