using System.Diagnostics.Contracts;
using Furria.Application.Clothing;
using Furria.Core.Clothing;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.Clothing;

public sealed partial class ClothingBatchService
{
    public async Task<ClothingBatchList> BatchesAsync(CancellationToken ct)
    {
        var now = _timeProvider.GetUtcNow();
        var rows = await SummaryRows(
                _dbContext
                    .ClothingBatches.AsNoTracking()
                    .OrderByDescending(batch => batch.OpenedAt)
                    .ThenByDescending(batch => batch.Id)
            )
            .ToListAsync(ct);
        var summaries = rows.Select(row => SummaryOf(row, now)).ToList();
        return new()
        {
            Open = summaries.SingleOrDefault(batch => batch.State == ClothingBatchState.Open),
            History = [.. summaries.Where(batch => batch.State != ClothingBatchState.Open)],
        };
    }

    public async Task<ClothingBatchDetails?> BatchAsync(int clothingBatchId, CancellationToken ct)
    {
        var row = await SummaryRows(
                _dbContext
                    .ClothingBatches.AsNoTracking()
                    .Where(batch => batch.Id == clothingBatchId)
            )
            .SingleOrDefaultAsync(ct);
        if (row is null)
            return null;

        var articles = await _dbContext
            .ClothingBatchArticles.AsNoTracking()
            .Where(link => link.ClothingBatchId == clothingBatchId)
            .OrderBy(link => link.Article!.SortOrder)
            .ThenBy(link => link.ClothingArticleId)
            .Select(link => new ClothingBatchArticleSummary
            {
                ClothingArticleId = link.ClothingArticleId,
                Name = link.Article!.Name,
                IsArchived = link.Article.ArchivedAt != null,
            })
            .ToListAsync(ct);
        return new()
        {
            Batch = SummaryOf(row, _timeProvider.GetUtcNow()),
            Articles = articles,
            Variants = await VariantsOfAsync(clothingBatchId, row.State, ct),
            OpenDesignedLineCount = await _dbContext.ClothingOrderLines.CountAsync(
                line =>
                    line.ClothingBatchId == clothingBatchId
                    && line.State == ClothingOrderLineState.Open
                    && line.ClothingDesignId != null,
                ct
            ),
        };
    }

    public async Task<ClothingSupplierList?> SupplierListAsync(
        int clothingBatchId,
        CancellationToken ct
    )
    {
        var batch = await _dbContext
            .ClothingBatches.AsNoTracking()
            .Where(batch => batch.Id == clothingBatchId)
            .Select(batch => new
            {
                batch.Title,
                batch.OrderDeadline,
                batch.State,
            })
            .SingleOrDefaultAsync(ct);
        if (batch is null)
            return null;

        var rows = (await VariantsOfAsync(clothingBatchId, batch.State, ct))
            .Where(variant => variant.Total > 0)
            .ToList();
        return new()
        {
            ClothingBatchId = clothingBatchId,
            Title = batch.Title,
            OrderDeadline = batch.OrderDeadline,
            Rows = rows,
            Total = rows.Sum(row => row.Total),
        };
    }

    private async Task<IReadOnlyList<ClothingBatchVariantSummary>> VariantsOfAsync(
        int clothingBatchId,
        ClothingBatchState state,
        CancellationToken ct
    )
    {
        var rows = await _dbContext
            .ClothingVariants.AsNoTracking()
            .Where(variant =>
                _dbContext.ClothingBatchArticles.Any(link =>
                    link.ClothingBatchId == clothingBatchId
                    && link.ClothingArticleId == variant.ClothingArticleId
                )
            )
            .OrderBy(variant => variant.Article!.SortOrder)
            .ThenBy(variant => variant.ClothingArticleId)
            .ThenBy(variant => variant.SortOrder)
            .ThenBy(variant => variant.Id)
            .Select(variant => new VariantRow(
                variant.Id,
                variant.ClothingArticleId,
                variant.Article!.Name,
                variant.ColourName,
                variant.ColourHex,
                variant.Size,
                variant.IsActive,
                _dbContext.ClothingOrderLines.Count(line =>
                    line.ClothingVariantId == variant.Id
                    && line.ClothingBatchId == clothingBatchId
                    && line.State != ClothingOrderLineState.Cancelled
                ),
                _dbContext.ClothingOrderLines.Count(line =>
                    line.ClothingVariantId == variant.Id
                    && line.ClothingBatchId == clothingBatchId
                    && line.State == ClothingOrderLineState.Open
                    && line.Supply == ClothingSupply.Batch
                ),
                _dbContext
                    .ClothingBatchStockQuantities.Where(quantity =>
                        quantity.ClothingBatchId == clothingBatchId
                        && quantity.ClothingVariantId == variant.Id
                    )
                    .Sum(quantity => quantity.Quantity),
                _dbContext
                    .ClothingStockMovements.Where(movement =>
                        movement.ClothingBatchId == clothingBatchId
                        && movement.ClothingVariantId == variant.Id
                    )
                    .Sum(movement => movement.Quantity),
                _dbContext
                    .ClothingBatchVariantOrders.Where(order =>
                        order.ClothingBatchId == clothingBatchId
                        && order.ClothingVariantId == variant.Id
                    )
                    .Select(order => new OrderedCounts(order.LineCount, order.OrderedQuantity))
                    .SingleOrDefault()
            ))
            .ToListAsync(ct);
        var counted = ClothingBatch.HasBeenOrdered(state) ? rows.Select(AsOrdered) : rows;
        return [.. counted.Where(IsShown).Select(VariantOf)];
    }

    private IQueryable<SummaryRow> SummaryRows(IQueryable<ClothingBatch> batches) =>
        batches.Select(batch => new SummaryRow(
            batch.Id,
            batch.Title,
            batch.OrderDeadline,
            batch.ExpectedDeliveryText,
            batch.State,
            batch.OpenedAt,
            batch.OrderedAt,
            batch.ArrivedAt,
            batch.CancelledAt,
            batch.Articles.Count,
            batch.State == ClothingBatchState.Ordered || batch.State == ClothingBatchState.Arrived
                ? batch.VariantOrders.Sum(order => order.LineCount)
                : _dbContext.ClothingOrderLines.Count(line =>
                    line.ClothingBatchId == batch.Id
                    && line.State != ClothingOrderLineState.Cancelled
                )
        ));

    [Pure]
    private static ClothingBatchSummary SummaryOf(SummaryRow row, DateTimeOffset now) =>
        new()
        {
            ClothingBatchId = row.ClothingBatchId,
            Title = row.Title,
            OrderDeadline = row.OrderDeadline,
            ExpectedDeliveryText = row.ExpectedDeliveryText,
            State = row.State,
            IsClosed = ClothingBatch.IsClosedAt(row.State, row.OrderDeadline, now),
            OpenedAt = row.OpenedAt,
            OrderedAt = row.OrderedAt,
            ArrivedAt = row.ArrivedAt,
            CancelledAt = row.CancelledAt,
            ArticleCount = row.ArticleCount,
            LineCount = row.LineCount,
        };

    [Pure]
    private static VariantRow AsOrdered(VariantRow row) =>
        row with
        {
            LineCount = row.Ordered?.LineCount ?? 0,
            StockQuantity = row.Ordered is { } ordered ? ordered.Quantity - ordered.LineCount : 0,
        };

    [Pure]
    private static bool IsShown(VariantRow row) =>
        row.IsActive || row.LineCount > 0 || row.StockQuantity > 0 || row.ReceivedQuantity > 0;

    [Pure]
    private static ClothingBatchVariantSummary VariantOf(VariantRow row) =>
        new()
        {
            ClothingVariantId = row.ClothingVariantId,
            ClothingArticleId = row.ClothingArticleId,
            ArticleName = row.ArticleName,
            ColourName = row.ColourName,
            ColourHex = row.ColourHex,
            Size = row.Size,
            IsActive = row.IsActive,
            LineCount = row.LineCount,
            OpenLineCount = row.OpenLineCount,
            StockQuantity = row.StockQuantity,
            Total = row.LineCount + row.StockQuantity,
            ReceivedQuantity = row.ReceivedQuantity,
        };

    private sealed record SummaryRow(
        int ClothingBatchId,
        string Title,
        DateTimeOffset OrderDeadline,
        string? ExpectedDeliveryText,
        ClothingBatchState State,
        DateTimeOffset OpenedAt,
        DateTimeOffset? OrderedAt,
        DateTimeOffset? ArrivedAt,
        DateTimeOffset? CancelledAt,
        int ArticleCount,
        int LineCount
    );

    private sealed record VariantRow(
        int ClothingVariantId,
        int ClothingArticleId,
        string ArticleName,
        string ColourName,
        string ColourHex,
        string Size,
        bool IsActive,
        int LineCount,
        int OpenLineCount,
        int StockQuantity,
        int ReceivedQuantity,
        OrderedCounts? Ordered
    );

    private sealed record OrderedCounts(int LineCount, int Quantity);
}
