namespace Furria.Application.Clothing;

public sealed record ClothingHandOutCommand
{
    public required int ClothingOrderId { get; init; }

    public required IReadOnlyList<int> ClothingOrderLineIds { get; init; }

    public required int? ByPersonId { get; init; }
}
