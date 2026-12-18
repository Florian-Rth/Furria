using Furria.Core.Clothing;

namespace Furria.Application.Clothing;

public sealed record ClothingShopVariantSummary
{
    public required int ClothingVariantId { get; init; }

    public required string ColourName { get; init; }

    public required string ColourHex { get; init; }

    public required string Size { get; init; }

    public required int SurchargeCents { get; init; }

    public required int PriceCents { get; init; }

    public required ClothingAvailability Availability { get; init; }
}
