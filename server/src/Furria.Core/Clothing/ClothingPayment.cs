using Furria.Core.Identity;

namespace Furria.Core.Clothing;

public sealed class ClothingPayment
{
    public const int MaxAmountCents =
        ClothingOrder.MaxLines
        * (ClothingArticle.MaxPriceCents + ClothingVariant.MaxSurchargeCents);

    public int Id { get; set; }

    public int ClothingOrderId { get; set; }

    public Guid RequestKey { get; set; }

    public int AmountCents { get; set; }

    public DateTimeOffset BookedAt { get; set; }

    public int? BookedByPersonId { get; set; }

    public DateTimeOffset? UndoneAt { get; set; }

    public int? UndoneByPersonId { get; set; }

    public ClothingOrder? Order { get; set; }

    public Person? BookedBy { get; set; }

    public Person? UndoneBy { get; set; }
}
