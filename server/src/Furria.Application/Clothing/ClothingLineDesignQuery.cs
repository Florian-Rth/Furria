namespace Furria.Application.Clothing;

public sealed record ClothingLineDesignQuery
{
    public required int ClothingOrderId { get; init; }

    public required int ClothingOrderLineId { get; init; }

    public required int? OrdererPersonId { get; init; }
}
