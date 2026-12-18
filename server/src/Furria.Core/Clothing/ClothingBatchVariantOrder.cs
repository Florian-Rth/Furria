namespace Furria.Core.Clothing;

public sealed class ClothingBatchVariantOrder
{
    public int ClothingBatchId { get; set; }

    public int ClothingVariantId { get; set; }

    public int LineCount { get; set; }

    public int OrderedQuantity { get; set; }

    public ClothingBatch? Batch { get; set; }

    public ClothingVariant? Variant { get; set; }
}
