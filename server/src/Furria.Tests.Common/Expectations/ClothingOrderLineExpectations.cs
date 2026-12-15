using Furria.Core.Clothing;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace Furria.Tests.Common.Expectations;

public sealed class ClothingOrderLineExpectations
{
    private readonly Expected _expected;
    private readonly int _clothingOrderLineId;

    internal ClothingOrderLineExpectations(Expected expected, int clothingOrderLineId)
    {
        _expected = expected;
        _clothingOrderLineId = clothingOrderLineId;
    }

    public Expected ToBe(
        ClothingSupply supply,
        bool holdsUnit,
        ClothingOrderLineState state,
        DateTimeOffset? readyAt
    ) =>
        _expected.Enqueue(
            async (dbContext, ct) =>
            {
                var line = await dbContext
                    .ClothingOrderLines.AsNoTracking()
                    .SingleAsync(row => row.Id == _clothingOrderLineId, ct);
                Assert.Equal(
                    (supply, holdsUnit, state, readyAt),
                    (line.Supply, line.HoldsUnit, line.State, line.ReadyAt)
                );
            }
        );

    public Expected ToBeInBatch(ClothingSupply supply, int? clothingBatchId) =>
        _expected.Enqueue(
            async (dbContext, ct) =>
            {
                var line = await dbContext
                    .ClothingOrderLines.AsNoTracking()
                    .SingleAsync(row => row.Id == _clothingOrderLineId, ct);
                Assert.Equal(
                    (supply, false, clothingBatchId),
                    (line.Supply, line.HoldsUnit, line.ClothingBatchId)
                );
            }
        );

    public Expected ToBeCancelledBy(int? personId, DateTimeOffset cancelledAt) =>
        _expected.Enqueue(
            async (dbContext, ct) =>
            {
                var line = await dbContext
                    .ClothingOrderLines.AsNoTracking()
                    .SingleAsync(row => row.Id == _clothingOrderLineId, ct);
                Assert.Equal(
                    (
                        ClothingOrderLineState.Cancelled,
                        false,
                        personId,
                        (DateTimeOffset?)cancelledAt
                    ),
                    (line.State, line.HoldsUnit, line.CancelledByPersonId, line.CancelledAt)
                );
            }
        );

    public Expected ToBeHandedOutBy(int? personId, DateTimeOffset handedOutAt) =>
        _expected.Enqueue(
            async (dbContext, ct) =>
            {
                var line = await dbContext
                    .ClothingOrderLines.AsNoTracking()
                    .SingleAsync(row => row.Id == _clothingOrderLineId, ct);
                Assert.Equal(
                    (
                        ClothingOrderLineState.HandedOut,
                        false,
                        personId,
                        (DateTimeOffset?)handedOutAt
                    ),
                    (line.State, line.HoldsUnit, line.HandedOutByPersonId, line.HandedOutAt)
                );
            }
        );
}
