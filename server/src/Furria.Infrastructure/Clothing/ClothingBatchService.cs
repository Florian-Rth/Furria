using System.Diagnostics.Contracts;
using System.Linq.Expressions;
using Furria.Application.Clothing;
using Furria.Application.Results;
using Furria.Core.Clothing;
using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace Furria.Infrastructure.Clothing;

public sealed partial class ClothingBatchService
{
    private const string OpenBatchIndex = "ix_clothing_batch_open";

    private static readonly Expression<Func<ClothingBatch, bool>> IsOpen = batch =>
        batch.State == ClothingBatchState.Open;

    private readonly AppDbContext _dbContext;
    private readonly ClothingBatches _batches;
    private readonly ClothingStockLedger _stockLedger;
    private readonly ClothingPushes _pushes;
    private readonly TimeProvider _timeProvider;

    public ClothingBatchService(
        AppDbContext dbContext,
        ClothingBatches batches,
        ClothingStockLedger stockLedger,
        ClothingPushes pushes,
        TimeProvider timeProvider
    )
    {
        _dbContext = dbContext;
        _batches = batches;
        _stockLedger = stockLedger;
        _pushes = pushes;
        _timeProvider = timeProvider;
    }

    public async Task<Result<int>> OpenAsync(ClothingBatchCommand command, CancellationToken ct)
    {
        try
        {
            return await OpenOnceAsync(command, ct);
        }
        catch (DbUpdateException exception) when (IsSecondOpenBatch(exception))
        {
            _dbContext.ChangeTracker.Clear();
            return Result<int>.Conflict(ClothingMessages.BatchAlreadyOpen);
        }
    }

    private async Task<Result<int>> OpenOnceAsync(
        ClothingBatchCommand command,
        CancellationToken ct
    )
    {
        var now = _timeProvider.GetUtcNow();
        if (command.OrderDeadline <= now)
            return Result<int>.Validation(ClothingMessages.DeadlineInPast);

        await using var transaction = await _dbContext.Database.BeginTransactionAsync(ct);
        if (await _dbContext.ClothingBatches.AnyAsync(IsOpen, ct))
            return Result<int>.Conflict(ClothingMessages.BatchAlreadyOpen);

        var articleIds = command.ClothingArticleIds.ToHashSet();
        var chosen = await ChosenArticlesCheckAsync(articleIds, articleIds, command, ct);
        if (!chosen.IsSuccess)
            return Result<int>.Carrying(chosen);

        var batch = new ClothingBatch
        {
            Title = command.Title,
            OrderDeadline = command.OrderDeadline,
            ExpectedDeliveryText = command.ExpectedDeliveryText,
            State = ClothingBatchState.Open,
            OpenedAt = now,
            Articles =
            [
                .. articleIds.Select(articleId => new ClothingBatchArticle
                {
                    ClothingArticleId = articleId,
                }),
            ],
            StockQuantities =
            [
                .. command.StockQuantities.Select(quantity => new ClothingBatchStockQuantity
                {
                    ClothingVariantId = quantity.ClothingVariantId,
                    Quantity = quantity.Quantity,
                }),
            ],
        };
        _dbContext.ClothingBatches.Add(batch);
        await _dbContext.SaveChangesAsync(ct);

        await LockVariantsOfAsync(articleIds, ct);
        await AbsorbWaitingLinesAsync(batch.Id, articleIds, ct);
        await transaction.CommitAsync(ct);
        return Result<int>.Success(batch.Id);
    }

    public async Task<Result> EditAsync(
        int clothingBatchId,
        ClothingBatchCommand command,
        CancellationToken ct
    )
    {
        await using var transaction = await _dbContext.Database.BeginTransactionAsync(ct);
        await _batches.LockAsync(clothingBatchId, ct);
        var now = _timeProvider.GetUtcNow();
        var batch = await _dbContext
            .ClothingBatches.Include(row => row.Articles)
            .Include(row => row.StockQuantities)
            .SingleOrDefaultAsync(row => row.Id == clothingBatchId, ct);
        if (batch is null)
            return Result.NotFound(ClothingMessages.UnknownBatch);
        if (batch.State != ClothingBatchState.Open)
            return Result.Conflict(ClothingMessages.BatchNotOpen);

        var articleIds = command.ClothingArticleIds.ToHashSet();
        var currentIds = batch.Articles.Select(link => link.ClothingArticleId).ToHashSet();
        var timing = TimingCheck(batch, command, articleIds.SetEquals(currentIds), now);
        if (!timing.IsSuccess)
            return timing;

        var addedIds = articleIds.Except(currentIds).ToHashSet();
        var removedIds = currentIds.Except(articleIds).ToHashSet();
        var chosen = await ChosenArticlesCheckAsync(articleIds, addedIds, command, ct);
        if (!chosen.IsSuccess)
            return chosen;

        await LockVariantsOfAsync(addedIds.Union(removedIds), ct);
        batch.Title = command.Title;
        batch.OrderDeadline = command.OrderDeadline;
        batch.ExpectedDeliveryText = command.ExpectedDeliveryText;
        ReplaceArticles(batch, addedIds, removedIds);
        ReplaceStockQuantities(batch, command.StockQuantities);
        await _dbContext.SaveChangesAsync(ct);

        await ReleaseLinesAsync(batch.Id, removedIds, ct);
        await AbsorbWaitingLinesAsync(batch.Id, addedIds, ct);
        await transaction.CommitAsync(ct);
        return Result.Success();
    }

    public async Task<Result> CancelAsync(int clothingBatchId, CancellationToken ct)
    {
        await using var transaction = await _dbContext.Database.BeginTransactionAsync(ct);
        var batch = await LockedBatchAsync(clothingBatchId, ct);
        if (batch is null)
            return Result.NotFound(ClothingMessages.UnknownBatch);
        if (batch.State != ClothingBatchState.Open)
            return Result.Conflict(ClothingMessages.BatchNotOpen);

        var articleIds = batch.Articles.Select(link => link.ClothingArticleId).ToHashSet();
        await LockVariantsOfAsync(articleIds, ct);
        batch.State = ClothingBatchState.Cancelled;
        batch.CancelledAt = _timeProvider.GetUtcNow();
        await _dbContext.SaveChangesAsync(ct);

        await ReleaseLinesAsync(batch.Id, articleIds, ct);
        await transaction.CommitAsync(ct);
        return Result.Success();
    }

    public async Task<Result> MarkOrderedAsync(int clothingBatchId, CancellationToken ct)
    {
        await using var transaction = await _dbContext.Database.BeginTransactionAsync(ct);
        var batch = await LockedBatchAsync(clothingBatchId, ct);
        if (batch is null)
            return Result.NotFound(ClothingMessages.UnknownBatch);
        if (batch.State != ClothingBatchState.Open)
            return Result.Conflict(ClothingMessages.BatchNotOpen);

        var now = _timeProvider.GetUtcNow();
        await LockVariantsOfAsync(batch.Articles.Select(link => link.ClothingArticleId), ct);
        batch.OrderDeadline = batch.OrderDeadline < now ? batch.OrderDeadline : now;
        batch.State = ClothingBatchState.Ordered;
        batch.OrderedAt = now;
        await FreezeVariantOrdersAsync(batch, ct);
        await _dbContext.SaveChangesAsync(ct);
        await transaction.CommitAsync(ct);
        return Result.Success();
    }

    public async Task<Result> ArriveAsync(ClothingBatchArrivalCommand command, CancellationToken ct)
    {
        await using var transaction = await _dbContext.Database.BeginTransactionAsync(ct);
        var batch = await LockedBatchAsync(command.ClothingBatchId, ct);
        if (batch is null)
            return Result.NotFound(ClothingMessages.UnknownBatch);
        if (batch.State != ClothingBatchState.Ordered)
            return Result.Conflict(ClothingMessages.BatchNotOrdered);

        var variantIds = await VariantIdsOfAsync(
            [.. batch.Articles.Select(link => link.ClothingArticleId)],
            ct
        );
        if (command.Received.Any(entry => !variantIds.Contains(entry.ClothingVariantId)))
            return Result.Validation(ClothingMessages.ReceivedOutsideBatch);

        await _stockLedger.LockVariantsAsync(variantIds, ct);
        var now = _timeProvider.GetUtcNow();
        var received = command.Received.ToDictionary(
            entry => entry.ClothingVariantId,
            entry => entry.Quantity
        );
        BookReceipts(batch.Id, received, command.ByPersonId, now);
        var lines = await ServeBatchLinesAsync(batch.Id, received, now, ct);
        batch.State = ClothingBatchState.Arrived;
        batch.ArrivedAt = now;
        await _dbContext.SaveChangesAsync(ct);

        await _pushes.StageReadyAsync(lines.ServedIds, ct);
        foreach (var variantId in VariantsToAllocate(received, lines.VariantIds))
            await _stockLedger.AllocateAsync(variantId, ct);
        await transaction.CommitAsync(ct);
        return Result.Success();
    }

    public async Task PushReachedDeadlinesAsync(CancellationToken ct)
    {
        var now = _timeProvider.GetUtcNow();
        var dueIds = await _dbContext
            .ClothingBatches.AsNoTracking()
            .Where(batch =>
                batch.State == ClothingBatchState.Open
                && batch.OrderDeadline <= now
                && batch.DeadlinePushedAt == null
            )
            .Select(batch => batch.Id)
            .ToListAsync(ct);
        foreach (var batchId in dueIds)
            await PushReachedDeadlineAsync(batchId, now, ct);
    }

    private async Task PushReachedDeadlineAsync(
        int clothingBatchId,
        DateTimeOffset now,
        CancellationToken ct
    )
    {
        await using var transaction = await _dbContext.Database.BeginTransactionAsync(ct);
        var marked = await _dbContext
            .ClothingBatches.Where(batch =>
                batch.Id == clothingBatchId
                && batch.State == ClothingBatchState.Open
                && batch.DeadlinePushedAt == null
            )
            .ExecuteUpdateAsync(
                setters => setters.SetProperty(batch => batch.DeadlinePushedAt, now),
                ct
            );
        if (marked == 0)
            return;

        await _pushes.StageBatchDeadlineAsync(clothingBatchId, ct);
        await transaction.CommitAsync(ct);
    }

    private async Task FreezeVariantOrdersAsync(ClothingBatch batch, CancellationToken ct)
    {
        var lineCounts = await _dbContext
            .ClothingOrderLines.Where(line =>
                line.ClothingBatchId == batch.Id && line.State != ClothingOrderLineState.Cancelled
            )
            .GroupBy(line => line.ClothingVariantId)
            .Select(group => new { VariantId = group.Key, Count = group.Count() })
            .ToDictionaryAsync(row => row.VariantId, row => row.Count, ct);
        var stockQuantities = await _dbContext
            .ClothingBatchStockQuantities.Where(quantity => quantity.ClothingBatchId == batch.Id)
            .ToDictionaryAsync(
                quantity => quantity.ClothingVariantId,
                quantity => quantity.Quantity,
                ct
            );
        foreach (var variantId in lineCounts.Keys.Union(stockQuantities.Keys).Order())
        {
            var lineCount = lineCounts.GetValueOrDefault(variantId);
            batch.VariantOrders.Add(
                new ClothingBatchVariantOrder
                {
                    ClothingVariantId = variantId,
                    LineCount = lineCount,
                    OrderedQuantity = lineCount + stockQuantities.GetValueOrDefault(variantId),
                }
            );
        }
    }

    private async Task<ClothingBatch?> LockedBatchAsync(int clothingBatchId, CancellationToken ct)
    {
        await _batches.LockAsync(clothingBatchId, ct);
        return await _dbContext
            .ClothingBatches.Include(batch => batch.Articles)
            .SingleOrDefaultAsync(batch => batch.Id == clothingBatchId, ct);
    }

    private async Task<Result> ChosenArticlesCheckAsync(
        IReadOnlySet<int> articleIds,
        IReadOnlySet<int> newArticleIds,
        ClothingBatchCommand command,
        CancellationToken ct
    )
    {
        var archivedById = await _dbContext
            .ClothingArticles.FromSql(
                $"SELECT * FROM clothing_article WHERE id = ANY({newArticleIds.Order().ToArray()}) ORDER BY id FOR SHARE"
            )
            .AsNoTracking()
            .ToDictionaryAsync(article => article.Id, article => article.ArchivedAt != null, ct);
        if (archivedById.Count != newArticleIds.Count)
            return Result.NotFound(ClothingMessages.UnknownBatchArticle);
        if (archivedById.Values.Any(isArchived => isArchived))
            return Result.Conflict(ClothingMessages.ArchivedBatchArticle);

        var variantIds = await VariantIdsOfAsync(articleIds, ct);
        return command.StockQuantities.All(quantity =>
            variantIds.Contains(quantity.ClothingVariantId)
        )
            ? Result.Success()
            : Result.Validation(ClothingMessages.StockQuantityOutsideBatch);
    }

    private async Task<HashSet<int>> VariantIdsOfAsync(
        IReadOnlyCollection<int> articleIds,
        CancellationToken ct
    ) =>
        (
            await _dbContext
                .ClothingVariants.AsNoTracking()
                .Where(variant => articleIds.Contains(variant.ClothingArticleId))
                .Select(variant => variant.Id)
                .ToListAsync(ct)
        ).ToHashSet();

    private async Task LockVariantsOfAsync(IEnumerable<int> articleIds, CancellationToken ct) =>
        await _stockLedger.LockVariantsAsync(await VariantIdsOfAsync([.. articleIds], ct), ct);

    private async Task AbsorbWaitingLinesAsync(
        int clothingBatchId,
        IReadOnlySet<int> articleIds,
        CancellationToken ct
    )
    {
        if (articleIds.Count == 0)
            return;

        var waiting = await _dbContext
            .ClothingOrderLines.Where(line =>
                line.State == ClothingOrderLineState.Open
                && line.Supply == ClothingSupply.Waiting
                && articleIds.Contains(line.Variant!.ClothingArticleId)
            )
            .ToListAsync(ct);
        foreach (var line in waiting)
        {
            line.Supply = ClothingSupply.Batch;
            line.ClothingBatchId = clothingBatchId;
        }
        await _dbContext.SaveChangesAsync(ct);
    }

    private async Task ReleaseLinesAsync(
        int clothingBatchId,
        IReadOnlySet<int> articleIds,
        CancellationToken ct
    )
    {
        if (articleIds.Count == 0)
            return;

        var released = await OpenBatchLines(clothingBatchId)
            .Where(line => articleIds.Contains(line.Variant!.ClothingArticleId))
            .ToListAsync(ct);
        foreach (var line in released)
        {
            line.Supply = ClothingSupply.Waiting;
            line.ClothingBatchId = null;
        }
        await _dbContext.SaveChangesAsync(ct);
        foreach (
            var variantId in released.Select(line => line.ClothingVariantId).Distinct().Order()
        )
            await _stockLedger.AllocateAsync(variantId, ct);
    }

    private void BookReceipts(
        int clothingBatchId,
        IReadOnlyDictionary<int, int> received,
        int? byPersonId,
        DateTimeOffset now
    ) =>
        _dbContext.ClothingStockMovements.AddRange(
            received
                .Where(entry => entry.Value > 0)
                .OrderBy(entry => entry.Key)
                .Select(entry => new ClothingStockMovement
                {
                    ClothingVariantId = entry.Key,
                    Kind = ClothingStockMovementKind.Receipt,
                    Quantity = entry.Value,
                    ClothingBatchId = clothingBatchId,
                    ByPersonId = byPersonId,
                    At = now,
                })
        );

    private async Task<ServedBatchLines> ServeBatchLinesAsync(
        int clothingBatchId,
        IReadOnlyDictionary<int, int> received,
        DateTimeOffset now,
        CancellationToken ct
    )
    {
        var lines = await OpenBatchLines(clothingBatchId)
            .OrderBy(line => line.Order!.PlacedAt)
            .ThenBy(line => line.Id)
            .ToListAsync(ct);
        var served = new List<int>();
        foreach (var variant in lines.GroupBy(line => line.ClothingVariantId))
        {
            var arrived = received.GetValueOrDefault(variant.Key);
            foreach (var line in variant.Take(arrived))
            {
                ClothingStockLedger.Reserve(line, now);
                served.Add(line.Id);
            }
            foreach (var line in variant.Skip(arrived))
            {
                line.Supply = ClothingSupply.Waiting;
                line.ClothingBatchId = null;
            }
        }
        return new(served, [.. lines.Select(line => line.ClothingVariantId).Distinct()]);
    }

    [Pure]
    private static IEnumerable<int> VariantsToAllocate(
        IReadOnlyDictionary<int, int> received,
        IReadOnlyList<int> variantsWithBatchLines
    ) =>
        received
            .Where(entry => entry.Value > 0)
            .Select(entry => entry.Key)
            .Union(variantsWithBatchLines)
            .Order();

    private IQueryable<ClothingOrderLine> OpenBatchLines(int clothingBatchId) =>
        _dbContext.ClothingOrderLines.Where(line =>
            line.ClothingBatchId == clothingBatchId
            && line.State == ClothingOrderLineState.Open
            && line.Supply == ClothingSupply.Batch
        );

    private static void ReplaceArticles(
        ClothingBatch batch,
        IReadOnlySet<int> addedIds,
        IReadOnlySet<int> removedIds
    )
    {
        foreach (
            var link in batch
                .Articles.Where(link => removedIds.Contains(link.ClothingArticleId))
                .ToList()
        )
            batch.Articles.Remove(link);
        foreach (var articleId in addedIds)
            batch.Articles.Add(new ClothingBatchArticle { ClothingArticleId = articleId });
    }

    private static void ReplaceStockQuantities(
        ClothingBatch batch,
        IReadOnlyList<ClothingBatchQuantity> quantities
    )
    {
        var wanted = quantities.ToDictionary(
            quantity => quantity.ClothingVariantId,
            quantity => quantity.Quantity
        );
        foreach (var kept in batch.StockQuantities.ToList())
        {
            if (wanted.Remove(kept.ClothingVariantId, out var quantity))
                kept.Quantity = quantity;
            else
                batch.StockQuantities.Remove(kept);
        }
        foreach (var (variantId, quantity) in wanted)
            batch.StockQuantities.Add(
                new ClothingBatchStockQuantity
                {
                    ClothingVariantId = variantId,
                    Quantity = quantity,
                }
            );
    }

    [Pure]
    private static Result TimingCheck(
        ClothingBatch batch,
        ClothingBatchCommand command,
        bool keepsArticles,
        DateTimeOffset now
    )
    {
        if (!ClothingBatch.IsClosedAt(batch.State, batch.OrderDeadline, now))
            return command.OrderDeadline > now
                ? Result.Success()
                : Result.Validation(ClothingMessages.DeadlineInPast);

        return command.OrderDeadline == batch.OrderDeadline && keepsArticles
            ? Result.Success()
            : Result.Conflict(ClothingMessages.BatchClosed);
    }

    [Pure]
    private static bool IsSecondOpenBatch(DbUpdateException exception) =>
        exception.InnerException
            is PostgresException
            {
                SqlState: PostgresErrorCodes.UniqueViolation,
                ConstraintName: OpenBatchIndex,
            };

    private sealed record ServedBatchLines(List<int> ServedIds, IReadOnlyList<int> VariantIds);
}
