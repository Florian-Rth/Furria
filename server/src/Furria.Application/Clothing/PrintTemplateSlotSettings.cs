using Furria.Core.Clothing;

namespace Furria.Application.Clothing;

public sealed record PrintTemplateSlotSettings
{
    public required PrintPlacement Placement { get; init; }

    public required PrintElement Element { get; init; }

    public required int? MaxChars { get; init; }

    public required PlotFont? FontKey { get; init; }

    public required int? TextHeightMm { get; init; }

    public required int PlotFoilId { get; init; }
}
