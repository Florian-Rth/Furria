using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace Furria.Tests.Common.Expectations;

public sealed class PracticePositionExpectations
{
    private readonly Expected _expected;
    private readonly int _personId;
    private readonly int _actId;

    internal PracticePositionExpectations(Expected expected, int personId, int actId)
    {
        _expected = expected;
        _personId = personId;
        _actId = actId;
    }

    public Expected ToBeAt(int stepId) =>
        _expected.Enqueue(
            async (dbContext, ct) => Assert.Equal(stepId, await StepIdAsync(dbContext, ct))
        );

    public Expected ToNotExist() =>
        _expected.Enqueue(async (dbContext, ct) => Assert.Null(await StepIdAsync(dbContext, ct)));

    private Task<int?> StepIdAsync(AppDbContext dbContext, CancellationToken ct) =>
        dbContext
            .PracticePositions.AsNoTracking()
            .Where(position => position.PersonId == _personId && position.ActId == _actId)
            .Select(position => (int?)position.StepId)
            .SingleOrDefaultAsync(ct);
}
