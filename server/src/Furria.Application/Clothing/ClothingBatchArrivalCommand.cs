namespace Furria.Application.Clothing;

public sealed record ClothingBatchArrivalCommand
{
    public required int ClothingBatchId { get; init; }

    public required IReadOnlyList<ClothingBatchQuantity> Received { get; init; }

    public required int? ByPersonId { get; init; }
}
