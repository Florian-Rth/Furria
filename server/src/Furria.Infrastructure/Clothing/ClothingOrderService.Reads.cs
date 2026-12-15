using System.Diagnostics.Contracts;
using System.Linq.Expressions;
using Furria.Application.Clothing;
using Furria.Core.Clothing;
using Furria.Core.Media;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.Clothing;

public sealed partial class ClothingOrderService
{
    public async Task<IReadOnlyList<ClothingOrderDetails>> OrdersOfAsync(
        int personId,
        CancellationToken ct
    )
    {
        var rows = await RowsOf(
                _dbContext
                    .ClothingOrders.AsNoTracking()
                    .Where(order => order.PersonId == personId)
                    .OrderByDescending(order => order.PlacedAt)
                    .ThenByDescending(order => order.Id)
            )
            .ToListAsync(ct);
        return [.. rows.Select(DetailsOf)];
    }

    public Task<ClothingOrderDetails?> OrderOfAsync(
        int clothingOrderId,
        int personId,
        CancellationToken ct
    ) =>
        SingleOrderAsync(
            _dbContext
                .ClothingOrders.AsNoTracking()
                .Where(order => order.Id == clothingOrderId && order.PersonId == personId),
            ct
        );

    public Task<ClothingOrderDetails?> ManagedOrderAsync(
        int clothingOrderId,
        CancellationToken ct
    ) =>
        SingleOrderAsync(
            _dbContext.ClothingOrders.AsNoTracking().Where(order => order.Id == clothingOrderId),
            ct
        );

    public async Task<IReadOnlyList<ClothingOrderDetails>> ManagedOrdersAsync(
        ClothingOrderFilter filter,
        CancellationToken ct
    )
    {
        var matching = _dbContext.ClothingOrders.AsNoTracking().Where(Matching(filter));
        var ordered = IsHistory(filter)
            ? matching
                .OrderByDescending(order => order.PlacedAt)
                .ThenByDescending(order => order.Id)
            : matching.OrderBy(order => order.PlacedAt).ThenBy(order => order.Id);

        var rows = await RowsOf(ordered).ToListAsync(ct);
        return [.. rows.Select(DetailsOf)];
    }

    private async Task<ClothingOrderDetails?> SingleOrderAsync(
        IQueryable<ClothingOrder> orders,
        CancellationToken ct
    )
    {
        var row = await RowsOf(orders).SingleOrDefaultAsync(ct);
        return row is null ? null : DetailsOf(row);
    }

    private static IQueryable<OrderRow> RowsOf(IQueryable<ClothingOrder> orders) =>
        orders.Select(order => new OrderRow(
            order.Id,
            order.Person == null
                ? null
                : new ClothingPerson(
                    order.Person.Id,
                    order.Person.FirstName,
                    order.Person.LastName
                ),
            order.PlacedBy == null
                ? null
                : new ClothingPerson(
                    order.PlacedBy.Id,
                    order.PlacedBy.FirstName,
                    order.PlacedBy.LastName
                ),
            order.PlacedAt,
            order
                .Lines.OrderBy(line => line.Variant!.Article!.SortOrder)
                .ThenBy(line => line.Variant!.SortOrder)
                .ThenBy(line => line.Id)
                .Select(line => new LineRow(
                    line.Id,
                    line.Variant!.ClothingArticleId,
                    line.Variant.Article!.Name,
                    line.Variant.Article.Kind,
                    line.Variant.Article.Silhouette,
                    line.Variant.Article.FrontPhotoId,
                    line.Variant.Article.FrontPhoto == null
                        ? null
                        : line.Variant.Article.FrontPhoto.RenderedAt,
                    line.ClothingVariantId,
                    line.Variant.ColourName,
                    line.Variant.ColourHex,
                    line.Variant.Size,
                    line.UnitPriceCents,
                    line.Supply,
                    line.HoldsUnit,
                    line.State,
                    line.ReadyAt,
                    line.CancelledAt,
                    line.CancelledBy == null
                        ? null
                        : new ClothingPerson(
                            line.CancelledBy.Id,
                            line.CancelledBy.FirstName,
                            line.CancelledBy.LastName
                        )
                ))
                .ToList()
        ));

    private ClothingOrderDetails DetailsOf(OrderRow row) =>
        new()
        {
            ClothingOrderId = row.ClothingOrderId,
            Person = row.Person,
            PlacedBy = row.PlacedBy,
            PlacedAt = row.PlacedAt,
            Status = ClothingOrderStatuses.Of([
                .. row.Lines.Select(line => new ClothingOrderLineFacts(line.State, line.HoldsUnit)),
            ]),
            TotalCents = row
                .Lines.Where(line => line.State != ClothingOrderLineState.Cancelled)
                .Sum(line => line.UnitPriceCents),
            Lines = [.. row.Lines.Select(LineOf)],
        };

    private ClothingOrderLineSummary LineOf(LineRow row) =>
        new()
        {
            ClothingOrderLineId = row.ClothingOrderLineId,
            ClothingArticleId = row.ClothingArticleId,
            ArticleName = row.ArticleName,
            Kind = row.Kind,
            Silhouette = row.Silhouette,
            FrontPhoto = _pictures.Of(
                MediaOwner.ClothingArticlePhoto(row.ClothingArticleId, ClothingPhotoSide.Front),
                row.FrontPhotoId,
                row.FrontPhotoRenderedAt
            ),
            ClothingVariantId = row.ClothingVariantId,
            ColourName = row.ColourName,
            ColourHex = row.ColourHex,
            Size = row.Size,
            UnitPriceCents = row.UnitPriceCents,
            Supply = row.Supply,
            State = row.State,
            IsReady = LineReadiness.IsReady(row.State, row.HoldsUnit),
            IsCancellableByMember = LineReadiness.IsCancellableByMember(row.State, row.HoldsUnit),
            ReadyAt = row.ReadyAt,
            CancelledAt = row.CancelledAt,
            CancelledBy = row.CancelledBy,
        };

    [Pure]
    private static bool IsHistory(ClothingOrderFilter filter) =>
        filter is ClothingOrderFilter.HandedOut or ClothingOrderFilter.Cancelled;

    [Pure]
    private static Expression<Func<ClothingOrder, bool>> Matching(ClothingOrderFilter filter) =>
        filter switch
        {
            ClothingOrderFilter.Waiting => order =>
                order.Lines.Any(line =>
                    line.State == ClothingOrderLineState.Open
                    && line.Supply == ClothingSupply.Waiting
                ),
            ClothingOrderFilter.Ready => order =>
                order.Lines.AsQueryable().Any(LineReadiness.ReadyLine),
            ClothingOrderFilter.HandedOut => order =>
                order.Lines.Any(line => line.State == ClothingOrderLineState.HandedOut),
            ClothingOrderFilter.Cancelled => order =>
                order.Lines.Any(line => line.State == ClothingOrderLineState.Cancelled),
            _ => order => order.Lines.Any(line => line.State == ClothingOrderLineState.Open),
        };

    private sealed record OrderRow(
        int ClothingOrderId,
        ClothingPerson? Person,
        ClothingPerson? PlacedBy,
        DateTimeOffset PlacedAt,
        List<LineRow> Lines
    );

    private sealed record LineRow(
        int ClothingOrderLineId,
        int ClothingArticleId,
        string ArticleName,
        ClothingArticleKind Kind,
        ClothingSilhouette Silhouette,
        int? FrontPhotoId,
        DateTimeOffset? FrontPhotoRenderedAt,
        int ClothingVariantId,
        string ColourName,
        string ColourHex,
        string Size,
        int UnitPriceCents,
        ClothingSupply Supply,
        bool HoldsUnit,
        ClothingOrderLineState State,
        DateTimeOffset? ReadyAt,
        DateTimeOffset? CancelledAt,
        ClothingPerson? CancelledBy
    );
}
