using Furria.Core.Identity;

namespace Furria.Core.Clothing;

public sealed class ClothingOrderLine
{
    public int Id { get; set; }

    public int ClothingOrderId { get; set; }

    public int ClothingVariantId { get; set; }

    public int UnitPriceCents { get; set; }

    public int PrintPriceCents { get; set; }

    public int? ClothingDesignId { get; set; }

    public DateTimeOffset? PlotStartedAt { get; set; }

    public DateTimeOffset? PrintedAt { get; set; }

    public ClothingSupply Supply { get; set; }

    public bool HoldsUnit { get; set; }

    public int? ClothingBatchId { get; set; }

    public ClothingOrderLineState State { get; set; }

    public DateTimeOffset? ReadyAt { get; set; }

    public DateTimeOffset? ReadyNotifiedAt { get; set; }

    public DateTimeOffset? CancelledAt { get; set; }

    public int? CancelledByPersonId { get; set; }

    public DateTimeOffset? HandedOutAt { get; set; }

    public int? HandedOutByPersonId { get; set; }

    public ClothingOrder? Order { get; set; }

    public ClothingVariant? Variant { get; set; }

    public ClothingBatch? Batch { get; set; }

    public ClothingDesign? Design { get; set; }

    public Person? CancelledBy { get; set; }

    public Person? HandedOutBy { get; set; }
}
