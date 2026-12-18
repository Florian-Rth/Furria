using Furria.Core.Clothing;

namespace Furria.Application.Clothing;

public sealed record ClothingDesignLayerSummary
{
    public required DesignLayerKind Kind { get; init; }

    public required string? Text { get; init; }

    public required PlotFont? FontKey { get; init; }

    public required DesignFoil? Foil { get; init; }

    public required DesignLogo? Logo { get; init; }
}
