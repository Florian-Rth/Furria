using Furria.Core.Groups;
using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.Groups;

public sealed class GroupTools
{
    private readonly AppDbContext _dbContext;

    public GroupTools(AppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public IQueryable<int> GroupIdsWith(GroupTool tool) =>
        _dbContext
            .Groups.Where(group =>
                _dbContext.GroupKindTools.Any(kindTool =>
                    kindTool.GroupKindId == group.GroupKindId && kindTool.Tool == tool
                )
            )
            .Select(group => group.Id);

    public async Task<bool> HasAsync(int? groupId, GroupTool tool, CancellationToken ct) =>
        groupId is { } id && await GroupIdsWith(tool).ContainsAsync(id, ct);
}
