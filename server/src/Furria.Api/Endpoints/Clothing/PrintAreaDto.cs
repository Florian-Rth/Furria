using System.Diagnostics.Contracts;
using Furria.Application.Clothing;
using Furria.Core.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed record PrintAreaDto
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

    [Pure]
    internal static PrintAreaDto From(PrintAreaSummary area) =>
        new()
        {
            PrintAreaId = area.PrintAreaId,
            Name = area.Name,
            Side = area.Side,
            Placement = area.Placement,
            RectLeft = area.RectLeft,
            RectTop = area.RectTop,
            RectWidth = area.RectWidth,
            RectHeight = area.RectHeight,
            MaxWidthMm = area.MaxWidthMm,
            MaxHeightMm = area.MaxHeightMm,
        };
}
