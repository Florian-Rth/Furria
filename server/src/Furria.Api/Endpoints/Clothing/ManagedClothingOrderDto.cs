using System.Diagnostics.Contracts;
using Furria.Api.Media;
using Furria.Application.Clothing;
using Furria.Core.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed record ManagedClothingOrderDto
{
    public required int ClothingOrderId { get; init; }

    public required ClothingPersonDto? Person { get; init; }

    public required ClothingPersonDto? PlacedBy { get; init; }

    public required DateTimeOffset PlacedAt { get; init; }

    public required ClothingOrderStatus Status { get; init; }

    public required int TotalCents { get; init; }

    public required int PaidCents { get; init; }

    public required int OwedCents { get; init; }

    public required IReadOnlyList<ClothingPaymentDto> Payments { get; init; }

    public required IReadOnlyList<ManagedClothingOrderLineDto> Lines { get; init; }

    [Pure]
    internal static ManagedClothingOrderDto From(ClothingOrderDetails order) =>
        new()
        {
            ClothingOrderId = order.ClothingOrderId,
            Person = ClothingPersonDto.From(order.Person),
            PlacedBy = ClothingPersonDto.From(order.PlacedBy),
            PlacedAt = order.PlacedAt,
            Status = order.Status,
            TotalCents = order.TotalCents,
            PaidCents = order.PaidCents,
            OwedCents = order.OwedCents,
            Payments = [.. order.Payments.Select(ClothingPaymentDto.From)],
            Lines = [.. order.Lines.Select(ManagedClothingOrderLineDto.From)],
        };
}

public sealed record ManagedClothingOrderLineDto
{
    public required int ClothingOrderLineId { get; init; }

    public required int ClothingArticleId { get; init; }

    public required string ArticleName { get; init; }

    public required ClothingArticleKind Kind { get; init; }

    public required ClothingSilhouette Silhouette { get; init; }

    public required PictureDto? FrontPhoto { get; init; }

    public required int ClothingVariantId { get; init; }

    public required string ColourName { get; init; }

    public required string ColourHex { get; init; }

    public required string Size { get; init; }

    public required int UnitPriceCents { get; init; }

    public required int PrintPriceCents { get; init; }

    public required ClothingDesignDto? Design { get; init; }

    public required DateTimeOffset? PlotStartedAt { get; init; }

    public required DateTimeOffset? PrintedAt { get; init; }

    public required ClothingSupply Supply { get; init; }

    public required ClothingOrderLineState State { get; init; }

    public required bool IsReady { get; init; }

    public required bool IsCancellableByMember { get; init; }

    public required DateTimeOffset? ReadyAt { get; init; }

    public required DateTimeOffset? CancelledAt { get; init; }

    public required ClothingPersonDto? CancelledBy { get; init; }

    public required DateTimeOffset? HandedOutAt { get; init; }

    public required ClothingPersonDto? HandedOutBy { get; init; }

    [Pure]
    internal static ManagedClothingOrderLineDto From(ClothingOrderLineSummary line) =>
        new()
        {
            ClothingOrderLineId = line.ClothingOrderLineId,
            ClothingArticleId = line.ClothingArticleId,
            ArticleName = line.ArticleName,
            Kind = line.Kind,
            Silhouette = line.Silhouette,
            FrontPhoto = PictureDto.From(line.FrontPhoto),
            ClothingVariantId = line.ClothingVariantId,
            ColourName = line.ColourName,
            ColourHex = line.ColourHex,
            Size = line.Size,
            UnitPriceCents = line.UnitPriceCents,
            PrintPriceCents = line.PrintPriceCents,
            Design = ClothingDesignDto.From(line.Design),
            PlotStartedAt = line.PlotStartedAt,
            PrintedAt = line.PrintedAt,
            Supply = line.Supply,
            State = line.State,
            IsReady = line.IsReady,
            IsCancellableByMember = line.IsCancellableByMember,
            ReadyAt = line.ReadyAt,
            CancelledAt = line.CancelledAt,
            CancelledBy = ClothingPersonDto.From(line.CancelledBy),
            HandedOutAt = line.HandedOutAt,
            HandedOutBy = ClothingPersonDto.From(line.HandedOutBy),
        };
}

public sealed record ClothingPaymentDto
{
    public required int ClothingPaymentId { get; init; }

    public required int AmountCents { get; init; }

    public required DateTimeOffset BookedAt { get; init; }

    public required ClothingPersonDto? BookedBy { get; init; }

    public required DateTimeOffset? UndoneAt { get; init; }

    public required ClothingPersonDto? UndoneBy { get; init; }

    [Pure]
    internal static ClothingPaymentDto From(ClothingPaymentSummary payment) =>
        new()
        {
            ClothingPaymentId = payment.ClothingPaymentId,
            AmountCents = payment.AmountCents,
            BookedAt = payment.BookedAt,
            BookedBy = ClothingPersonDto.From(payment.BookedBy),
            UndoneAt = payment.UndoneAt,
            UndoneBy = ClothingPersonDto.From(payment.UndoneBy),
        };
}

public sealed record ClothingPersonDto
{
    public required int PersonId { get; init; }

    public required string FirstName { get; init; }

    public required string LastName { get; init; }

    [Pure]
    internal static ClothingPersonDto? From(ClothingPerson? person) =>
        person is null
            ? null
            : new()
            {
                PersonId = person.PersonId,
                FirstName = person.FirstName,
                LastName = person.LastName,
            };
}
