namespace Furria.Application.Clothing;

public sealed record ClothingCountCommand
{
    public required int ClothingVariantId { get; init; }

    public required int Counted { get; init; }

    public required int? ByPersonId { get; init; }
}
