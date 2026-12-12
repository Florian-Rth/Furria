using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.Groups;

public static class GroupLock
{
    public static Task LockGroupsAsync(
        this AppDbContext dbContext,
        IReadOnlyCollection<int> groupIds,
        CancellationToken ct
    )
    {
        var ids = groupIds.Order().ToArray();

        return dbContext.Database.ExecuteSqlAsync(
            $"SELECT 1 FROM \"group\" WHERE id = ANY({ids}) ORDER BY id FOR NO KEY UPDATE",
            ct
        );
    }
}
