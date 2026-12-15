namespace Furria.Application.Clothing;

public sealed record ManagedClothingVariantDetails
{
    public required int ClothingVariantId { get; init; }

    public required string ColourName { get; init; }

    public required string ColourHex { get; init; }

    public required string Size { get; init; }

    public required int SurchargeCents { get; init; }

    public required bool IsActive { get; init; }

    public required bool IsReferenced { get; init; }
}
