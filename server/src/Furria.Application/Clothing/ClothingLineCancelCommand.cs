namespace Furria.Application.Clothing;

public sealed record ClothingLineCancelCommand
{
    public required int ClothingOrderLineId { get; init; }

    public required int? CancelledByPersonId { get; init; }
}
