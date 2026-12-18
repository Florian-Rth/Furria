using Furria.Core.Clothing;
using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace Furria.Tests.Common.Expectations;

public sealed class ClothingSettingsExpectations
{
    private readonly Expected _expected;

    internal ClothingSettingsExpectations(Expected expected)
    {
        _expected = expected;
    }

    public Expected ToChargePerCm(int printRateCentsPerCm) =>
        _expected.Enqueue(
            async (dbContext, ct) =>
                Assert.Equal(
                    printRateCentsPerCm,
                    (
                        await dbContext.ClothingSettings.AsNoTracking().SingleAsync(ct)
                    ).PrintRateCentsPerCm
                )
        );
}
