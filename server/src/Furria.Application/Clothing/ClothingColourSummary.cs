namespace Furria.Application.Clothing;

public sealed record ClothingColourSummary
{
    public required string ColourName { get; init; }

    public required string ColourHex { get; init; }
}
