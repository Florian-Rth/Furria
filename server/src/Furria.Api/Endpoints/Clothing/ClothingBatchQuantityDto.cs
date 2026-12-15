using System.Diagnostics.Contracts;
using Furria.Application.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed record ClothingBatchQuantityDto
{
    public required int ClothingVariantId { get; init; }

    public required int Quantity { get; init; }

    [Pure]
    internal ClothingBatchQuantity ToQuantity() => new(ClothingVariantId, Quantity);
}
