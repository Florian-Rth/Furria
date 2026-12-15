using Furria.Core.Clothing;
using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.Clothing;

public sealed class ClothingBatches
{
    private readonly AppDbContext _dbContext;

    public ClothingBatches(AppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public Task ShareOpenAsync(CancellationToken ct) =>
        _dbContext.Database.ExecuteSqlAsync(
            $"SELECT 1 FROM clothing_batch WHERE state = {nameof(ClothingBatchState.Open)} FOR SHARE",
            ct
        );

    public Task LockAsync(int clothingBatchId, CancellationToken ct) =>
        _dbContext.Database.ExecuteSqlAsync(
            $"SELECT 1 FROM clothing_batch WHERE id = {clothingBatchId} FOR UPDATE",
            ct
        );

    public async Task<CollectingBatch?> CollectingAsync(DateTimeOffset now, CancellationToken ct)
    {
        var batch = await _dbContext
            .ClothingBatches.AsNoTracking()
            .Where(batch => batch.State == ClothingBatchState.Open && batch.OrderDeadline > now)
            .Select(batch => new
            {
                batch.Id,
                batch.Title,
                batch.OrderDeadline,
                batch.ExpectedDeliveryText,
                ArticleIds = batch.Articles.Select(link => link.ClothingArticleId).ToList(),
            })
            .SingleOrDefaultAsync(ct);
        return batch is null
            ? null
            : new CollectingBatch(
                batch.Id,
                batch.Title,
                batch.OrderDeadline,
                batch.ExpectedDeliveryText,
                batch.ArticleIds.ToHashSet()
            );
    }
}
