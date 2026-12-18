using Furria.Application.Clothing;
using Furria.Application.Results;
using Furria.Core.Clothing;
using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.Clothing;

public sealed class ClothingStockService
{
    private readonly AppDbContext _dbContext;
    private readonly ClothingStockLedger _stockLedger;

    public ClothingStockService(AppDbContext dbContext, ClothingStockLedger stockLedger)
    {
        _dbContext = dbContext;
        _stockLedger = stockLedger;
    }

    public async Task<ClothingArticleStockDetails?> ArticleStockAsync(
        int clothingArticleId,
        CancellationToken ct
    )
    {
        var article = await _dbContext
            .ClothingArticles.AsNoTracking()
            .Where(article => article.Id == clothingArticleId)
            .Select(article => new
            {
                article.Id,
                article.Name,
                Variants = article
                    .Variants.OrderBy(variant => variant.SortOrder)
                    .ThenBy(variant => variant.Id)
                    .ToList(),
            })
            .SingleOrDefaultAsync(ct);
        if (article is null)
            return null;

        var levels = await _stockLedger.LevelsAsync(
            [.. article.Variants.Select(variant => variant.Id)],
            ct
        );
        return new ClothingArticleStockDetails
        {
            ClothingArticleId = article.Id,
            Name = article.Name,
            Variants =
            [
                .. article.Variants.Select(variant => StockOf(variant, levels[variant.Id])),
            ],
        };
    }

    public Task<Result> ReceiveAsync(ClothingStockCommand command, CancellationToken ct) =>
        BookAsync(
            command.ClothingVariantId,
            command.ByPersonId,
            (level, isArchived) =>
                isArchived
                    ? Result<int>.Conflict(ClothingMessages.ReceiptOnArchivedArticle)
                    : Result<int>.Success(command.Quantity),
            ClothingStockMovementKind.Receipt,
            ct
        );

    public Task<Result> CountAsync(ClothingCountCommand command, CancellationToken ct) =>
        BookAsync(
            command.ClothingVariantId,
            command.ByPersonId,
            (level, _) =>
                command.Counted < level.Reserved
                    ? Result<int>.Conflict(ClothingMessages.CountBelowReserved(level.Reserved))
                    : Result<int>.Success(command.Counted - level.OnHand),
            ClothingStockMovementKind.Correction,
            ct
        );

    public Task<Result> WriteOffAsync(ClothingStockCommand command, CancellationToken ct) =>
        BookAsync(
            command.ClothingVariantId,
            command.ByPersonId,
            (level, _) =>
                command.Quantity > level.Free
                    ? Result<int>.Conflict(ClothingMessages.WriteOffAboveFree(level.Free))
                    : Result<int>.Success(-command.Quantity),
            ClothingStockMovementKind.WriteOff,
            ct
        );

    private async Task<Result> BookAsync(
        int clothingVariantId,
        int? byPersonId,
        Func<ClothingStockLevel, bool, Result<int>> quantityOf,
        ClothingStockMovementKind kind,
        CancellationToken ct
    )
    {
        await using var transaction = await _dbContext.Database.BeginTransactionAsync(ct);
        await _stockLedger.LockVariantsAsync([clothingVariantId], ct);
        var isArchived = await _dbContext
            .ClothingVariants.Where(variant => variant.Id == clothingVariantId)
            .Select(variant => (bool?)(variant.Article!.ArchivedAt != null))
            .SingleOrDefaultAsync(ct);
        if (isArchived is null)
            return Result.NotFound(ClothingMessages.UnknownVariantId);

        var quantity = quantityOf(
            await _stockLedger.LevelAsync(clothingVariantId, ct),
            isArchived.Value
        );
        if (!quantity.IsSuccess)
            return Result.Carrying(quantity);

        if (quantity.Value != 0)
            await _stockLedger.BookAsync(clothingVariantId, kind, quantity.Value, byPersonId, ct);
        await transaction.CommitAsync(ct);
        return Result.Success();
    }

    private static ClothingVariantStockSummary StockOf(
        ClothingVariant variant,
        ClothingStockLevel level
    ) =>
        new()
        {
            ClothingVariantId = variant.Id,
            ColourName = variant.ColourName,
            ColourHex = variant.ColourHex,
            Size = variant.Size,
            IsActive = variant.IsActive,
            OnHand = level.OnHand,
            Reserved = level.Reserved,
            Free = level.Free,
            Waiting = level.Waiting,
            InBatch = level.InBatch,
        };
}
