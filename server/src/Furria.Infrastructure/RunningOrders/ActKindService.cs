using Furria.Application.RunningOrders;
using Furria.Core.Club;
using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.RunningOrders;

public sealed class ActKindService
{
    private readonly AppDbContext _dbContext;
    private readonly TimeProvider _timeProvider;

    public ActKindService(AppDbContext dbContext, TimeProvider timeProvider)
    {
        _dbContext = dbContext;
        _timeProvider = timeProvider;
    }

    public async Task<IReadOnlyList<ActKindSummary>> GetKindsAsync(CancellationToken ct) =>
        await _dbContext
            .ActKinds.AsNoTracking()
            .OrderBy(kind => kind.GroupKindId == null)
            .ThenBy(kind => EF.Functions.Collate(kind.Name, GermanCollation.Name))
            .ThenBy(kind => kind.Id)
            .Select(kind => new ActKindSummary
            {
                ActKindId = kind.Id,
                Name = kind.Name,
                GroupKindId = kind.GroupKindId,
                ArchivedOn = kind.ArchivedOn,
            })
            .ToListAsync(ct);

    public Task<int?> OfGroupAsync(int groupId, CancellationToken ct) =>
        _dbContext
            .Groups.Where(group => group.Id == groupId)
            .Select(group =>
                _dbContext
                    .ActKinds.Where(kind =>
                        kind.GroupKindId != null && kind.GroupKindId == group.GroupKindId
                    )
                    .Select(kind => (int?)kind.Id)
                    .FirstOrDefault()
            )
            .SingleOrDefaultAsync(ct);

    public async Task CarryAlongAsync(int groupId, int? groupKindId, CancellationToken ct)
    {
        var relevantYear = ClubSession.RelevantYearOf(ClubClock.Today(_timeProvider));
        var actKindId = await MirrorOfAsync(groupKindId, ct);
        var acts = await _dbContext
            .Acts.Where(act => act.GroupId == groupId && act.SessionYear >= relevantYear)
            .ToListAsync(ct);

        foreach (var act in acts)
            act.ActKindId = actKindId;
    }

    private async Task<int?> MirrorOfAsync(int? groupKindId, CancellationToken ct) =>
        groupKindId is { } id
            ? await _dbContext
                .ActKinds.Where(kind => kind.GroupKindId == id)
                .Select(kind => (int?)kind.Id)
                .SingleOrDefaultAsync(ct)
            : null;
}
