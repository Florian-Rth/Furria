using Furria.Core.Groups;
using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace Furria.Tests.Common.Expectations;

public sealed class GroupKindExpectations
{
    private readonly Expected _expected;
    private readonly int _groupKindId;

    internal GroupKindExpectations(Expected expected, int groupKindId)
    {
        _expected = expected;
        _groupKindId = groupKindId;
    }

    public Expected ToHaveName(string name) =>
        _expected.Enqueue(
            async (dbContext, ct) => Assert.Equal(name, (await SingleAsync(dbContext, ct)).Name)
        );

    public Expected ToBeArchivedOn(DateOnly? archivedOn) =>
        _expected.Enqueue(
            async (dbContext, ct) =>
                Assert.Equal(archivedOn, (await SingleAsync(dbContext, ct)).ArchivedOn)
        );

    public Expected ToHaveTools(params GroupTool[] tools) =>
        _expected.Enqueue(
            async (dbContext, ct) =>
                Assert.Equal(
                    tools.Order(),
                    (
                        await dbContext
                            .GroupKindTools.AsNoTracking()
                            .Where(row => row.GroupKindId == _groupKindId)
                            .Select(row => row.Tool)
                            .ToListAsync(ct)
                    ).Order()
                )
        );

    public Expected ToBeOpen() =>
        _expected.Enqueue(
            async (dbContext, ct) => Assert.Null((await SingleAsync(dbContext, ct)).ArchivedOn)
        );

    private Task<GroupKind> SingleAsync(AppDbContext dbContext, CancellationToken ct) =>
        dbContext.GroupKinds.AsNoTracking().SingleAsync(row => row.Id == _groupKindId, ct);
}
