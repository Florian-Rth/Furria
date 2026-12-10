using Furria.Application.Results;
using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.LiveDirection;

internal static class LiveDirectionLock
{
    private const long LiveDirectionLockKey = 7_300_018;

    public static async Task<Result<T>> UnderLiveDirectionLockAsync<T>(
        this AppDbContext dbContext,
        Func<Task<Result<T>>> write,
        CancellationToken ct
    )
    {
        await using var transaction = await dbContext.Database.BeginTransactionAsync(ct);
        await dbContext.Database.ExecuteSqlAsync(
            $"SELECT pg_advisory_xact_lock({LiveDirectionLockKey})",
            ct
        );

        var result = await write();
        if (result.IsSuccess)
            await transaction.CommitAsync(ct);

        return result;
    }
}
