namespace Furria.Application.Clothing;

public sealed record ClothingShopBatchFact
{
    public required DateTimeOffset OrderDeadline { get; init; }

    public required string? ExpectedDeliveryText { get; init; }
}
