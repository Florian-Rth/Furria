using Furria.Core.Clothing;

namespace Furria.Application.Clothing;

public sealed record PrintTemplateSlotSettings
{
    public required PrintPlacement Placement { get; init; }

    public required PrintElement Element { get; init; }

    public required PrintSlotFill Fill { get; init; }

    public required string? FixedText { get; init; }

    public required int? FixedLogoId { get; init; }

    public required int? MaxChars { get; init; }

    public required PlotFont? FontKey { get; init; }

    public required double BoxLeft { get; init; }

    public required double BoxTop { get; init; }

    public required double BoxWidth { get; init; }

    public required double BoxHeight { get; init; }

    public required int PlotFoilId { get; init; }
}
