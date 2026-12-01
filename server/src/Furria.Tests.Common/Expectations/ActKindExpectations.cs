using Furria.Core.RunningOrders;
using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace Furria.Tests.Common.Expectations;

public sealed class ActKindExpectations
{
    private readonly Expected _expected;
    private readonly int _actKindId;

    internal ActKindExpectations(Expected expected, int actKindId)
    {
        _expected = expected;
        _actKindId = actKindId;
    }

    public Expected ToHaveName(string name) =>
        _expected.Enqueue(
            async (dbContext, ct) => Assert.Equal(name, (await SingleAsync(dbContext, ct)).Name)
        );

    public Expected ToHaveSpread(RuleStrength? spread) =>
        _expected.Enqueue(
            async (dbContext, ct) =>
                Assert.Equal(spread, (await SingleAsync(dbContext, ct)).SpreadStrength)
        );

    public Expected ToBeOwn() =>
        _expected.Enqueue(
            async (dbContext, ct) => Assert.Null((await SingleAsync(dbContext, ct)).GroupKindId)
        );

    public Expected ToBeArchivedOn(DateOnly? archivedOn) =>
        _expected.Enqueue(
            async (dbContext, ct) =>
                Assert.Equal(archivedOn, (await SingleAsync(dbContext, ct)).ArchivedOn)
        );

    private Task<ActKind> SingleAsync(AppDbContext dbContext, CancellationToken ct) =>
        dbContext.ActKinds.AsNoTracking().SingleAsync(row => row.Id == _actKindId, ct);
}
