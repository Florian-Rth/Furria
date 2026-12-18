namespace Furria.Core.Clothing;

public sealed class ClothingBatchStockQuantity
{
    public int ClothingBatchId { get; set; }

    public int ClothingVariantId { get; set; }

    public int Quantity { get; set; }

    public ClothingBatch? Batch { get; set; }

    public ClothingVariant? Variant { get; set; }
}
