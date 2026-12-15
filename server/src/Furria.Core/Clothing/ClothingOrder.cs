using Furria.Core.Identity;

namespace Furria.Core.Clothing;

public sealed class ClothingOrder
{
    public const int MaxLines = 50;

    public int Id { get; set; }

    public int? PersonId { get; set; }

    public DateTimeOffset PlacedAt { get; set; }

    public int? PlacedByPersonId { get; set; }

    public Guid? RequestKey { get; set; }

    public Person? Person { get; set; }

    public Person? PlacedBy { get; set; }

    public ICollection<ClothingOrderLine> Lines { get; set; } = [];

    public ICollection<ClothingPayment> Payments { get; set; } = [];
}
