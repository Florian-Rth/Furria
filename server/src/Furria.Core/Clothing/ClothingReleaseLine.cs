namespace Furria.Core.Clothing;

public sealed record ClothingReleaseLine(
    int ClothingOrderLineId,
    ClothingOrderLineState State,
    int PriceCents
);
