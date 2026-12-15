using Furria.Core.Clothing;
using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.Clothing;

public sealed class ClothingStockLedger
{
    private readonly AppDbContext _dbContext;
    private readonly TimeProvider _timeProvider;

    public ClothingStockLedger(AppDbContext dbContext, TimeProvider timeProvider)
    {
        _dbContext = dbContext;
        _timeProvider = timeProvider;
    }

    public async Task LockVariantsAsync(IEnumerable<int> clothingVariantIds, CancellationToken ct)
    {
        var ids = clothingVariantIds.Distinct().Order().ToArray();
        if (ids.Length == 0)
            return;

        await _dbContext.Database.ExecuteSqlAsync(
            $"SELECT 1 FROM clothing_variant WHERE id = ANY({ids}) ORDER BY id FOR UPDATE",
            ct
        );
    }

    public Task LockVariantsOfArticleAsync(int clothingArticleId, CancellationToken ct) =>
        _dbContext.Database.ExecuteSqlAsync(
            $"SELECT 1 FROM clothing_variant WHERE clothing_article_id = {clothingArticleId} ORDER BY id FOR UPDATE",
            ct
        );

    public async Task<IReadOnlyDictionary<int, ClothingStockLevel>> LevelsAsync(
        IReadOnlyCollection<int> clothingVariantIds,
        CancellationToken ct
    )
    {
        var onHand = await _dbContext
            .ClothingStockMovements.AsNoTracking()
            .Where(movement => clothingVariantIds.Contains(movement.ClothingVariantId))
            .GroupBy(movement => movement.ClothingVariantId)
            .Select(group => new
            {
                VariantId = group.Key,
                OnHand = group.Sum(movement => movement.Quantity),
            })
            .ToDictionaryAsync(row => row.VariantId, row => row.OnHand, ct);
        var lines = await _dbContext
            .ClothingOrderLines.AsNoTracking()
            .Where(line =>
                clothingVariantIds.Contains(line.ClothingVariantId)
                && line.State == ClothingOrderLineState.Open
            )
            .GroupBy(line => line.ClothingVariantId)
            .Select(group => new
            {
                VariantId = group.Key,
                Reserved = group.Count(line => line.HoldsUnit),
                Waiting = group.Count(line => line.Supply == ClothingSupply.Waiting),
            })
            .ToDictionaryAsync(row => row.VariantId, ct);

        return clothingVariantIds
            .Distinct()
            .ToDictionary(
                id => id,
                id => new ClothingStockLevel(
                    onHand.GetValueOrDefault(id),
                    lines.TryGetValue(id, out var open) ? open.Reserved : 0,
                    lines.TryGetValue(id, out var waiting) ? waiting.Waiting : 0
                )
            );
    }

    public async Task<ClothingStockLevel> LevelAsync(int clothingVariantId, CancellationToken ct) =>
        (await LevelsAsync([clothingVariantId], ct))[clothingVariantId];

    public async Task BookAsync(
        int clothingVariantId,
        ClothingStockMovementKind kind,
        int quantity,
        int? byPersonId,
        CancellationToken ct
    )
    {
        _dbContext.ClothingStockMovements.Add(
            new ClothingStockMovement
            {
                ClothingVariantId = clothingVariantId,
                Kind = kind,
                Quantity = quantity,
                ByPersonId = byPersonId,
                At = _timeProvider.GetUtcNow(),
            }
        );
        await _dbContext.SaveChangesAsync(ct);
        await AllocateAsync(clothingVariantId, ct);
    }

    public async Task AllocateAsync(int clothingVariantId, CancellationToken ct)
    {
        await LockVariantsAsync([clothingVariantId], ct);
        var free = (await LevelAsync(clothingVariantId, ct)).Free;
        if (free == 0)
            return;

        var served = await _dbContext
            .ClothingOrderLines.Where(line =>
                line.ClothingVariantId == clothingVariantId
                && line.State == ClothingOrderLineState.Open
                && line.Supply == ClothingSupply.Waiting
            )
            .OrderBy(line => line.Order!.PlacedAt)
            .ThenBy(line => line.Id)
            .Take(free)
            .ToListAsync(ct);
        if (served.Count == 0)
            return;

        var now = _timeProvider.GetUtcNow();
        foreach (var line in served)
            Reserve(line, now);
        await _dbContext.SaveChangesAsync(ct);
    }

    public static void Reserve(ClothingOrderLine line, DateTimeOffset now)
    {
        line.Supply = ClothingSupply.Stock;
        line.HoldsUnit = true;
        LineReadiness.Settle(line, now);
    }
}
