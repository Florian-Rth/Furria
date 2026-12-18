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

    public Task<ClothingOrderPage> ManagedOrdersAsync(
        ClothingOrderPageQuery query,
        CancellationToken ct
    ) =>
        query.Filter.IsPagedHistory()
            ? HistoryPageAsync(query, ct)
            : WholeQueueAsync(query.Filter, ct);

    private async Task<ClothingOrderPage> WholeQueueAsync(
        ClothingOrderFilter filter,
        CancellationToken ct
    )
    {
        var rows = await RowsOf(
                _dbContext
                    .ClothingOrders.AsNoTracking()
                    .Where(Matching(filter))
                    .OrderBy(order => order.PlacedAt)
                    .ThenBy(order => order.Id)
            )
            .ToListAsync(ct);
        return new() { Orders = [.. rows.Select(DetailsOf)], Next = null };
    }

    private async Task<ClothingOrderPage> HistoryPageAsync(
        ClothingOrderPageQuery query,
        CancellationToken ct
    )
    {
        var matching = _dbContext.ClothingOrders.AsNoTracking().Where(Matching(query.Filter));
        if (query.After is { } after)
            matching = matching.Where(Before(after));

        var ordered = matching
            .OrderByDescending(order => order.PlacedAt)
            .ThenByDescending(order => order.Id);
        var rows = await RowsOf(ordered.Take(query.Limit + 1)).ToListAsync(ct);
        var page = rows.Take(query.Limit).ToList();
        return new()
        {
            Orders = [.. page.Select(DetailsOf)],
            Next =
                rows.Count > query.Limit
                    ? new ClothingOrderCursor(page[^1].PlacedAt, page[^1].ClothingOrderId)
                    : null,
        };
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
                    line.PrintPriceCents,
                    line.Design == null
                        ? null
                        : new DesignRow(
                            line.Design.Id,
                            line.Design.TemplateName,
                            line.Design.Summary
                        ),
                    line.PlotStartedAt,
                    line.PrintedAt,
                    line.Supply,
                    line.Batch == null ? null : line.Batch.OrderDeadline,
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
                        ),
                    line.HandedOutAt,
                    line.HandedOutBy == null
                        ? null
                        : new ClothingPerson(
                            line.HandedOutBy.Id,
                            line.HandedOutBy.FirstName,
                            line.HandedOutBy.LastName
                        )
                ))
                .ToList(),
            order
                .Payments.OrderBy(payment => payment.BookedAt)
                .ThenBy(payment => payment.Id)
                .Select(payment => new ClothingPaymentSummary
                {
                    ClothingPaymentId = payment.Id,
                    AmountCents = payment.AmountCents,
                    BookedAt = payment.BookedAt,
                    BookedBy =
                        payment.BookedBy == null
                            ? null
                            : new ClothingPerson(
                                payment.BookedBy.Id,
                                payment.BookedBy.FirstName,
                                payment.BookedBy.LastName
                            ),
                    UndoneAt = payment.UndoneAt,
                    UndoneBy =
                        payment.UndoneBy == null
                            ? null
                            : new ClothingPerson(
                                payment.UndoneBy.Id,
                                payment.UndoneBy.FirstName,
                                payment.UndoneBy.LastName
                            ),
                })
                .ToList()
        ));

    private ClothingOrderDetails DetailsOf(OrderRow row)
    {
        var totalCents = ClothingOrderMoney.TotalOf(
            row.Lines.Select(line => (line.State, line.UnitPriceCents + line.PrintPriceCents))
        );
        var paidCents = ClothingOrderMoney.PaidOf(
            row.Payments.Select(payment => (payment.AmountCents, payment.UndoneAt))
        );
        return new()
        {
            ClothingOrderId = row.ClothingOrderId,
            Person = row.Person,
            PlacedBy = row.PlacedBy,
            PlacedAt = row.PlacedAt,
            Status = ClothingOrderStatuses.Of([.. row.Lines.Select(FactsOf)]),
            TotalCents = totalCents,
            PaidCents = paidCents,
            OwedCents = ClothingOrderMoney.OwedOf(totalCents, paidCents),
            Payments = row.Payments,
            Lines = [.. row.Lines.Select(LineOf)],
        };
    }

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
            PrintPriceCents = row.PrintPriceCents,
            Design = row.Design is { } design
                ? ClothingDesigns.SummaryOf(
                    design.ClothingDesignId,
                    design.TemplateName,
                    design.Summary
                )
                : null,
            PlotStartedAt = row.PlotStartedAt,
            PrintedAt = row.PrintedAt,
            Supply = row.Supply,
            State = row.State,
            IsReady = LineReadiness.IsReady(FactsOf(row)),
            IsCancellableByMember = LineReadiness.IsCancellableByMember(
                FactsOf(row),
                row.PlotStartedAt,
                BatchDeadlineOf(row.Supply, row.BatchDeadline),
                _timeProvider.GetUtcNow()
            ),
            ReadyAt = row.ReadyAt,
            CancelledAt = row.CancelledAt,
            CancelledBy = row.CancelledBy,
            HandedOutAt = row.HandedOutAt,
            HandedOutBy = row.HandedOutBy,
        };

    [Pure]
    private static ClothingOrderLineFacts FactsOf(LineRow row) =>
        new(
            row.State,
            row.HoldsUnit,
            LineReadiness.AwaitsPrint(row.Design?.ClothingDesignId, row.PrintedAt)
        );

    [Pure]
    private static Expression<Func<ClothingOrder, bool>> Before(ClothingOrderCursor after) =>
        order =>
            order.PlacedAt < after.PlacedAt
            || (order.PlacedAt == after.PlacedAt && order.Id < after.ClothingOrderId);

    [Pure]
    private static Expression<Func<ClothingOrder, bool>> Matching(ClothingOrderFilter filter) =>
        filter switch
        {
            ClothingOrderFilter.Waiting => order =>
                order.Lines.AsQueryable().Any(ClothingOrderFilters.IsWaitingLine),
            ClothingOrderFilter.Ready => order =>
                order.Lines.AsQueryable().Any(LineReadiness.ReadyLine),
            ClothingOrderFilter.ToPrint => order =>
                order.Lines.AsQueryable().Any(ClothingOrderFilters.IsLineToPrint),
            ClothingOrderFilter.HandedOut => order =>
                order.Lines.Any(line => line.State == ClothingOrderLineState.HandedOut),
            ClothingOrderFilter.Cancelled => order =>
                order.Lines.Any(line => line.State == ClothingOrderLineState.Cancelled),
            _ => ClothingOrderFilters.IsOpen,
        };

    private sealed record OrderRow(
        int ClothingOrderId,
        ClothingPerson? Person,
        ClothingPerson? PlacedBy,
        DateTimeOffset PlacedAt,
        List<LineRow> Lines,
        List<ClothingPaymentSummary> Payments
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
        int PrintPriceCents,
        DesignRow? Design,
        DateTimeOffset? PlotStartedAt,
        DateTimeOffset? PrintedAt,
        ClothingSupply Supply,
        DateTimeOffset? BatchDeadline,
        bool HoldsUnit,
        ClothingOrderLineState State,
        DateTimeOffset? ReadyAt,
        DateTimeOffset? CancelledAt,
        ClothingPerson? CancelledBy,
        DateTimeOffset? HandedOutAt,
        ClothingPerson? HandedOutBy
    );

    private sealed record DesignRow(
        int ClothingDesignId,
        string? TemplateName,
        DesignDigest Summary
    );
}
