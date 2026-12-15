namespace Furria.Application.Registry;

public sealed record PersonClothingLine
{
    public required int ClothingOrderLineId { get; init; }

    public required string ArticleName { get; init; }

    public required string ColourName { get; init; }

    public required string Size { get; init; }

    public required bool IsCancelledOnArchive { get; init; }
}
