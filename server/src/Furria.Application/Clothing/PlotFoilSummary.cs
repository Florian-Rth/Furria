using Furria.Core.Clothing;

namespace Furria.Application.Clothing;

public sealed record PlotFoilSummary
{
    public required int PlotFoilId { get; init; }

    public required string Name { get; init; }

    public required string ColourHex { get; init; }

    public required PlotFoilMaterial Material { get; init; }

    public required bool IsInStock { get; init; }

    public required int SortOrder { get; init; }

    public required bool IsUsedByTemplates { get; init; }

    public required bool IsRetired { get; init; }
}
