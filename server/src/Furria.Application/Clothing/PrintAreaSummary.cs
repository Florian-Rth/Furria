using Furria.Core.Clothing;

namespace Furria.Application.Clothing;

public sealed record PrintAreaSummary
{
    public required int PrintAreaId { get; init; }

    public required string Name { get; init; }

    public required PrintSide Side { get; init; }

    public required PrintPlacement Placement { get; init; }

    public required double RectLeft { get; init; }

    public required double RectTop { get; init; }

    public required double RectWidth { get; init; }

    public required double RectHeight { get; init; }

    public required int MaxWidthMm { get; init; }

    public required int MaxHeightMm { get; init; }
}
