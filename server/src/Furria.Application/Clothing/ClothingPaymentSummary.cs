namespace Furria.Application.Clothing;

public sealed record ClothingPaymentSummary
{
    public required int ClothingPaymentId { get; init; }

    public required int AmountCents { get; init; }

    public required DateTimeOffset BookedAt { get; init; }

    public required ClothingPerson? BookedBy { get; init; }

    public required DateTimeOffset? UndoneAt { get; init; }

    public required ClothingPerson? UndoneBy { get; init; }
}
