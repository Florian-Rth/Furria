namespace Furria.Application.Clothing;

public sealed record ClothingPaymentCommand
{
    public required int ClothingOrderId { get; init; }

    public required Guid RequestKey { get; init; }

    public required int AmountCents { get; init; }

    public required int? BookedByPersonId { get; init; }
}
