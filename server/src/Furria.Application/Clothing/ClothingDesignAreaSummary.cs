using Furria.Core.Clothing;

namespace Furria.Application.Clothing;

public sealed record ClothingDesignAreaSummary
{
    public required int PrintAreaId { get; init; }

    public required string Name { get; init; }

    public required PrintSide Side { get; init; }

    public required PrintPlacement Placement { get; init; }

    public required double DesignHeightMm { get; init; }

    public required int PriceCents { get; init; }

    public required IReadOnlyList<ClothingDesignLayerSummary> Layers { get; init; }
}
