using System.Diagnostics.Contracts;
using Furria.Api.Media;
using Furria.Application.Clothing;
using Furria.Core.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed record MyClothingOrderDto
{
    public required int ClothingOrderId { get; init; }

    public required DateTimeOffset PlacedAt { get; init; }

    public required ClothingOrderStatus Status { get; init; }

    public required int TotalCents { get; init; }

    public required int PaidCents { get; init; }

    public required int OwedCents { get; init; }

    public required IReadOnlyList<MyClothingOrderLineDto> Lines { get; init; }

    [Pure]
    internal static MyClothingOrderDto From(ClothingOrderDetails order, int personId) =>
        new()
        {
            ClothingOrderId = order.ClothingOrderId,
            PlacedAt = order.PlacedAt,
            Status = order.Status,
            TotalCents = order.TotalCents,
            PaidCents = order.PaidCents,
            OwedCents = order.OwedCents,
            Lines = [.. order.Lines.Select(line => MyClothingOrderLineDto.From(line, personId))],
        };
}

public sealed record MyClothingOrderLineDto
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

    public required ClothingSupply Supply { get; init; }

    public required ClothingOrderLineState State { get; init; }

    public required bool IsReady { get; init; }

    public required bool IsCancellableByMember { get; init; }

    public required DateTimeOffset? ReadyAt { get; init; }

    public required DateTimeOffset? CancelledAt { get; init; }

    public required bool IsCancelledByMe { get; init; }

    public required DateTimeOffset? HandedOutAt { get; init; }

    [Pure]
    internal static MyClothingOrderLineDto From(ClothingOrderLineSummary line, int personId) =>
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
            Supply = line.Supply,
            State = line.State,
            IsReady = line.IsReady,
            IsCancellableByMember = line.IsCancellableByMember,
            ReadyAt = line.ReadyAt,
            CancelledAt = line.CancelledAt,
            IsCancelledByMe = line.CancelledBy?.PersonId == personId,
            HandedOutAt = line.HandedOutAt,
        };
}
