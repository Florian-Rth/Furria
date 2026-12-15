using Furria.Core.Clothing;

namespace Furria.Application.Clothing;

public sealed record PlotFoilSettings
{
    public required string Name { get; init; }

    public required string ColourHex { get; init; }

    public required PlotFoilMaterial Material { get; init; }

    public required bool IsInStock { get; init; }

    public required int SortOrder { get; init; }
}
