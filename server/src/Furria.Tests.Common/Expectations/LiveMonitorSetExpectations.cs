using Microsoft.EntityFrameworkCore;
using Xunit;

namespace Furria.Tests.Common.Expectations;

public sealed class LiveMonitorSetExpectations
{
    private readonly Expected _expected;

    internal LiveMonitorSetExpectations(Expected expected)
    {
        _expected = expected;
    }

    public Expected ToHaveCount(int count) =>
        _expected.Enqueue(
            async (dbContext, ct) =>
                Assert.Equal(count, await dbContext.LiveMonitors.CountAsync(ct))
        );

    public Expected ToHavePairedTo(int liveEveningId, int count) =>
        _expected.Enqueue(
            async (dbContext, ct) =>
                Assert.Equal(
                    count,
                    await dbContext.LiveMonitors.CountAsync(
                        monitor => monitor.LiveEveningId == liveEveningId,
                        ct
                    )
                )
        );
}
