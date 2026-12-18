namespace Furria.Application.Clothing;

public sealed record ClothingOrderPage
{
    public required IReadOnlyList<ClothingOrderDetails> Orders { get; init; }

    public required ClothingOrderCursor? Next { get; init; }
}
