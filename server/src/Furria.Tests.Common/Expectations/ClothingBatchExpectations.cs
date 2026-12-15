using Furria.Core.Clothing;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace Furria.Tests.Common.Expectations;

public sealed class ClothingBatchExpectations
{
    private readonly Expected _expected;
    private readonly int _clothingBatchId;

    internal ClothingBatchExpectations(Expected expected, int clothingBatchId)
    {
        _expected = expected;
        _clothingBatchId = clothingBatchId;
    }

    public Expected ToBe(ClothingBatchState state) =>
        _expected.Enqueue(
            async (dbContext, ct) =>
            {
                var batch = await dbContext
                    .ClothingBatches.AsNoTracking()
                    .SingleAsync(row => row.Id == _clothingBatchId, ct);
                Assert.Equal(state, batch.State);
            }
        );

    public Expected ToBeTitled(string title, DateTimeOffset orderDeadline) =>
        _expected.Enqueue(
            async (dbContext, ct) =>
            {
                var batch = await dbContext
                    .ClothingBatches.AsNoTracking()
                    .SingleAsync(row => row.Id == _clothingBatchId, ct);
                Assert.Equal((title, orderDeadline), (batch.Title, batch.OrderDeadline));
            }
        );

    public Expected ToHaveArticles(params int[] clothingArticleIds) =>
        _expected.Enqueue(
            async (dbContext, ct) =>
            {
                var stored = await dbContext
                    .ClothingBatchArticles.AsNoTracking()
                    .Where(link => link.ClothingBatchId == _clothingBatchId)
                    .Select(link => link.ClothingArticleId)
                    .OrderBy(id => id)
                    .ToListAsync(ct);
                Assert.Equal(clothingArticleIds.Order(), stored);
            }
        );

    public Expected ToHaveStockQuantities(
        params (int ClothingVariantId, int Quantity)[] quantities
    ) =>
        _expected.Enqueue(
            async (dbContext, ct) =>
            {
                var stored = await dbContext
                    .ClothingBatchStockQuantities.AsNoTracking()
                    .Where(quantity => quantity.ClothingBatchId == _clothingBatchId)
                    .OrderBy(quantity => quantity.ClothingVariantId)
                    .Select(quantity => new { quantity.ClothingVariantId, quantity.Quantity })
                    .ToListAsync(ct);
                Assert.Equal(
                    quantities.OrderBy(quantity => quantity.ClothingVariantId),
                    stored.Select(row => (row.ClothingVariantId, row.Quantity))
                );
            }
        );

    public Expected ToHaveDeadlinePushedAt(DateTimeOffset? deadlinePushedAt) =>
        _expected.Enqueue(
            async (dbContext, ct) =>
            {
                var batch = await dbContext
                    .ClothingBatches.AsNoTracking()
                    .SingleAsync(row => row.Id == _clothingBatchId, ct);
                Assert.Equal(deadlinePushedAt, batch.DeadlinePushedAt);
            }
        );
}
