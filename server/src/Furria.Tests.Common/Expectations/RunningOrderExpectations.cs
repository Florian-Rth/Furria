using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace Furria.Tests.Common.Expectations;

public sealed class RunningOrderExpectations
{
    private readonly Expected _expected;
    private readonly int _eventId;

    internal RunningOrderExpectations(Expected expected, int eventId)
    {
        _expected = expected;
        _eventId = eventId;
    }

    public Expected ToNotExist() =>
        _expected.Enqueue(
            async (dbContext, ct) =>
                Assert.False(
                    await dbContext
                        .RunningOrders.AsNoTracking()
                        .AnyAsync(row => row.CalendarEntryId == _eventId, ct),
                    $"Expected no running order for event {_eventId}."
                )
        );

    public Expected ToHaveVersion(int version) =>
        _expected.Enqueue(
            async (dbContext, ct) =>
                Assert.Equal(
                    version,
                    (
                        await dbContext
                            .RunningOrders.AsNoTracking()
                            .SingleAsync(row => row.CalendarEntryId == _eventId, ct)
                    ).Version
                )
        );

    public Expected ToHaveAppearancesOf(params int[] actIds) =>
        _expected.Enqueue(
            async (dbContext, ct) =>
                Assert.Equal(
                    actIds.Order(),
                    await dbContext
                        .Appearances.AsNoTracking()
                        .Where(row => row.CalendarEntryId == _eventId)
                        .Select(row => row.ActId)
                        .OrderBy(actId => actId)
                        .ToListAsync(ct)
                )
        );

    public Expected ToPlaceInOrder(params int[] actIds) =>
        _expected.Enqueue(
            async (dbContext, ct) =>
                Assert.Equal(
                    actIds,
                    await dbContext
                        .Appearances.AsNoTracking()
                        .Where(row => row.CalendarEntryId == _eventId && row.Position != null)
                        .OrderBy(row => row.Position)
                        .Select(row => row.ActId)
                        .ToListAsync(ct)
                )
        );

    public Expected ToBeChangedSinceConfirmed() =>
        _expected.Enqueue(
            async (dbContext, ct) =>
                Assert.True(
                    await dbContext
                        .RunningOrders.AsNoTracking()
                        .AnyAsync(
                            row => row.CalendarEntryId == _eventId && row.ChangedSinceConfirmed,
                            ct
                        ),
                    $"Expected the running order of event {_eventId} to be changed since confirmed."
                )
        );
}
