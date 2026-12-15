using Furria.Core.Clothing;

namespace Furria.Application.Clothing;

public sealed record ClothingOrderPageQuery
{
    public required ClothingOrderFilter Filter { get; init; }

    public required ClothingOrderCursor? After { get; init; }

    public required int Limit { get; init; }
}
