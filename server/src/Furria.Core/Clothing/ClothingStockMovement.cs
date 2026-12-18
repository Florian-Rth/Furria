using Furria.Core.Identity;

namespace Furria.Core.Clothing;

public sealed class ClothingStockMovement
{
    public const int MaxQuantity = 500;
    public const int MaxCounted = 10_000;

    public int Id { get; set; }

    public int ClothingVariantId { get; set; }

    public ClothingStockMovementKind Kind { get; set; }

    public int Quantity { get; set; }

    public int? ClothingOrderLineId { get; set; }

    public int? ClothingLoanId { get; set; }

    public int? ClothingBatchId { get; set; }

    public int? ByPersonId { get; set; }

    public DateTimeOffset At { get; set; }

    public ClothingVariant? Variant { get; set; }

    public ClothingOrderLine? OrderLine { get; set; }

    public ClothingLoan? Loan { get; set; }

    public ClothingBatch? Batch { get; set; }

    public Person? By { get; set; }
}
