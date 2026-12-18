namespace Furria.Core.Clothing;

public sealed record ClothingOrderLineFacts(
    ClothingOrderLineState State,
    bool HoldsUnit,
    bool AwaitsPrint
);
