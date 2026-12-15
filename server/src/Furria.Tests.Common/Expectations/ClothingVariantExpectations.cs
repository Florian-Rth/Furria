using Furria.Core.Clothing;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace Furria.Tests.Common.Expectations;

public sealed class ClothingVariantExpectations
{
    private readonly Expected _expected;
    private readonly int _clothingVariantId;

    internal ClothingVariantExpectations(Expected expected, int clothingVariantId)
    {
        _expected = expected;
        _clothingVariantId = clothingVariantId;
    }

    public Expected ToStandAt(int onHand, int reserved) =>
        _expected.Enqueue(
            async (dbContext, ct) =>
            {
                var movements = await dbContext
                    .ClothingStockMovements.AsNoTracking()
                    .Where(movement => movement.ClothingVariantId == _clothingVariantId)
                    .SumAsync(movement => movement.Quantity, ct);
                var held = await dbContext
                    .ClothingOrderLines.AsNoTracking()
                    .CountAsync(
                        line =>
                            line.ClothingVariantId == _clothingVariantId
                            && line.HoldsUnit
                            && line.State == ClothingOrderLineState.Open,
                        ct
                    );
                Assert.Equal((onHand, reserved), (movements, held));
            }
        );

    public Expected ToHaveMovements(
        params (ClothingStockMovementKind Kind, int Quantity)[] movements
    ) =>
        _expected.Enqueue(
            async (dbContext, ct) =>
            {
                var stored = await dbContext
                    .ClothingStockMovements.AsNoTracking()
                    .Where(movement => movement.ClothingVariantId == _clothingVariantId)
                    .OrderBy(movement => movement.Id)
                    .Select(movement => new { movement.Kind, movement.Quantity })
                    .ToListAsync(ct);
                Assert.Equal(movements, stored.Select(row => (row.Kind, row.Quantity)));
            }
        );

    public Expected ToHaveLines(
        params (ClothingSupply Supply, bool HoldsUnit, ClothingOrderLineState State)[] lines
    ) =>
        _expected.Enqueue(
            async (dbContext, ct) =>
            {
                var stored = await dbContext
                    .ClothingOrderLines.AsNoTracking()
                    .Where(line => line.ClothingVariantId == _clothingVariantId)
                    .OrderBy(line => line.Id)
                    .Select(line => new
                    {
                        line.Supply,
                        line.HoldsUnit,
                        line.State,
                    })
                    .ToListAsync(ct);
                Assert.Equal(lines, stored.Select(row => (row.Supply, row.HoldsUnit, row.State)));
            }
        );

    public Expected ToBeActive(bool isActive) =>
        _expected.Enqueue(
            async (dbContext, ct) =>
            {
                var variant = await dbContext
                    .ClothingVariants.AsNoTracking()
                    .SingleAsync(row => row.Id == _clothingVariantId, ct);
                Assert.Equal(isActive, variant.IsActive);
            }
        );
}
