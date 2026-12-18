using Furria.Core.Identity;

namespace Furria.Core.Clothing;

public sealed class ClothingLoan
{
    public int Id { get; set; }

    public int? PersonId { get; set; }

    public int ClothingVariantId { get; set; }

    public int? ClothingOrderLineId { get; set; }

    public DateOnly SinceOn { get; set; }

    public DateOnly? EndedOn { get; set; }

    public ClothingLoanEnding? Ending { get; set; }

    public int? RecordedByPersonId { get; set; }

    public Guid? RequestKey { get; set; }

    public int? EndedByPersonId { get; set; }

    public Person? Person { get; set; }

    public ClothingVariant? Variant { get; set; }

    public ClothingOrderLine? OrderLine { get; set; }

    public Person? RecordedBy { get; set; }

    public Person? EndedBy { get; set; }
}
