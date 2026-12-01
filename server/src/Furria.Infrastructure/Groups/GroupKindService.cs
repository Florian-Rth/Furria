using System.Diagnostics.Contracts;
using System.Linq.Expressions;
using Furria.Application.Groups;
using Furria.Application.Results;
using Furria.Core.Club;
using Furria.Core.Groups;
using Furria.Core.RunningOrders;
using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.Groups;

public sealed class GroupKindService
{
    private const int NoGroupKindId = 0;
    private const string UnknownKindMessage = "Diese Gruppenart gibt es nicht.";
    private const string DuplicateNameMessage = WriteConflictMessages.DuplicateGroupKind;
    private const string ArchivedKindMessage =
        "Eine archivierte Gruppenart kann nicht bearbeitet werden.";
    private const string AlreadyArchivedMessage = "Diese Gruppenart ist bereits archiviert.";
    private const string NotArchivedMessage = "Diese Gruppenart ist nicht archiviert.";
    private const string ActKindNameMessage = "Eine Art der Sessionsauftritte heißt schon so.";
    private const string KindInUseMessage =
        "Diese Gruppenart ist in Benutzung. Ordne die Gruppen zuerst einer anderen Art zu.";

    private static readonly Expression<Func<GroupKind, KindRow>> KindProjection =
        kind => new KindRow(
            kind.Id,
            kind.Name,
            kind.ArchivedOn,
            kind.Tools.Select(row => row.Tool).ToList()
        );

    private readonly AppDbContext _dbContext;
    private readonly TimeProvider _timeProvider;

    public GroupKindService(AppDbContext dbContext, TimeProvider timeProvider)
    {
        _dbContext = dbContext;
        _timeProvider = timeProvider;
    }

    public async Task<IReadOnlyList<GroupKindDetails>> GetKindsAsync(CancellationToken ct)
    {
        var kinds = await OrderedKinds(_dbContext.GroupKinds.AsNoTracking())
            .Select(KindProjection)
            .AsSingleQuery()
            .ToListAsync(ct);

        var usage = await _dbContext
            .Groups.AsNoTracking()
            .Where(group => group.GroupKindId != null && group.ArchivedOn == null)
            .GroupBy(group => group.GroupKindId)
            .Select(bucket => new UsageRow(bucket.Key ?? NoGroupKindId, bucket.Count()))
            .ToListAsync(ct);

        var countsByKind = usage.ToDictionary(row => row.GroupKindId, row => row.GroupCount);

        return [.. kinds.Select(kind => ToDetails(kind, CountOf(countsByKind, kind.Id)))];
    }

    public async Task<IReadOnlyList<RunningGroupKind>> GetRunningKindsAsync(CancellationToken ct) =>
        await OrderedKinds(
                _dbContext.GroupKinds.AsNoTracking().Where(kind => kind.ArchivedOn == null)
            )
            .Select(kind => new RunningGroupKind { GroupKindId = kind.Id, Name = kind.Name })
            .ToListAsync(ct);

    public async Task<Result<int>> CreateAsync(GroupKindCreateCommand command, CancellationToken ct)
    {
        if (await NameRefusalAsync(command.Name, NoGroupKindId, ct) is { } refusal)
            return Result<int>.Conflict(refusal);

        var kind = new GroupKind { Name = command.Name, Tools = ToolRowsOf(command.Tools) };

        _dbContext.GroupKinds.Add(kind);
        _dbContext.ActKinds.Add(new ActKind { Name = kind.Name, GroupKind = kind });

        var saved = await _dbContext.SaveOrConflictAsync(ct);
        if (!saved.IsSuccess)
            return Result<int>.Conflict(saved.Error.Message);

        return Result<int>.Success(kind.Id);
    }

    public async Task<Result> UpdateAsync(GroupKindUpdateCommand command, CancellationToken ct)
    {
        var kind = await TrackedKindWithToolsAsync(command.GroupKindId, ct);

        if (kind is null)
            return Result.NotFound(UnknownKindMessage);

        if (kind.ArchivedOn is not null)
            return Result.Conflict(ArchivedKindMessage);

        if (await NameRefusalAsync(command.Name, command.GroupKindId, ct) is { } refusal)
            return Result.Conflict(refusal);

        kind.Name = command.Name;
        (await TrackedMirrorAsync(kind.Id, ct)).Name = command.Name;
        SwitchTools(kind, command.Tools);

        return await _dbContext.SaveOrConflictAsync(ct);
    }

    public async Task<Result> ArchiveAsync(int groupKindId, CancellationToken ct)
    {
        var kind = await TrackedKindAsync(groupKindId, ct);

        if (kind is null)
            return Result.NotFound(UnknownKindMessage);

        if (kind.ArchivedOn is not null)
            return Result.Conflict(AlreadyArchivedMessage);

        if (await IsInUseAsync(groupKindId, ct))
            return Result.Conflict(KindInUseMessage);

        kind.ArchivedOn = ClubClock.Today(_timeProvider);
        (await TrackedMirrorAsync(kind.Id, ct)).ArchivedOn = kind.ArchivedOn;
        await _dbContext.SaveChangesAsync(ct);

        return Result.Success();
    }

    public async Task<Result> RestoreAsync(int groupKindId, CancellationToken ct)
    {
        var kind = await TrackedKindAsync(groupKindId, ct);

        if (kind is null)
            return Result.NotFound(UnknownKindMessage);

        if (kind.ArchivedOn is null)
            return Result.Conflict(NotArchivedMessage);

        if (await NameRefusalAsync(kind.Name, groupKindId, ct) is { } refusal)
            return Result.Conflict(refusal);

        kind.ArchivedOn = null;
        (await TrackedMirrorAsync(kind.Id, ct)).ArchivedOn = null;

        return await _dbContext.SaveOrConflictAsync(ct);
    }

    private Task<GroupKind?> TrackedKindAsync(int groupKindId, CancellationToken ct) =>
        _dbContext.GroupKinds.SingleOrDefaultAsync(row => row.Id == groupKindId, ct);

    private Task<ActKind> TrackedMirrorAsync(int groupKindId, CancellationToken ct) =>
        _dbContext.ActKinds.SingleAsync(row => row.GroupKindId == groupKindId, ct);

    private Task<GroupKind?> TrackedKindWithToolsAsync(int groupKindId, CancellationToken ct) =>
        _dbContext
            .GroupKinds.Include(row => row.Tools)
            .SingleOrDefaultAsync(row => row.Id == groupKindId, ct);

    private static void SwitchTools(GroupKind kind, IReadOnlyList<GroupTool> tools)
    {
        foreach (var switchedOff in kind.Tools.Where(row => !tools.Contains(row.Tool)).ToList())
            kind.Tools.Remove(switchedOff);

        foreach (var switchedOn in ToolRowsOf(tools.Except(kind.Tools.Select(row => row.Tool))))
            kind.Tools.Add(switchedOn);
    }

    private async Task<string?> NameRefusalAsync(
        string name,
        int exceptKindId,
        CancellationToken ct
    ) =>
        await NameIsTakenAsync(name, exceptKindId, ct) ? DuplicateNameMessage
        : await OwnActKindIsNamedAsync(name, ct) ? ActKindNameMessage
        : null;

    private Task<bool> NameIsTakenAsync(string name, int exceptKindId, CancellationToken ct)
    {
        var lowered = name.ToLowerInvariant();

        return _dbContext
            .GroupKinds.AsNoTracking()
            .AnyAsync(
                row =>
                    row.ArchivedOn == null
                    && row.Id != exceptKindId
                    && row.Name.ToLower() == lowered,
                ct
            );
    }

    private Task<bool> OwnActKindIsNamedAsync(string name, CancellationToken ct)
    {
        var lowered = name.ToLowerInvariant();

        return _dbContext
            .ActKinds.AsNoTracking()
            .AnyAsync(
                row =>
                    row.GroupKindId == null
                    && row.ArchivedOn == null
                    && row.Name.ToLower() == lowered,
                ct
            );
    }

    private Task<bool> IsInUseAsync(int groupKindId, CancellationToken ct) =>
        _dbContext
            .Groups.AsNoTracking()
            .AnyAsync(row => row.GroupKindId == groupKindId && row.ArchivedOn == null, ct);

    [Pure]
    private static IQueryable<GroupKind> OrderedKinds(IQueryable<GroupKind> kinds) =>
        kinds
            .OrderBy(kind => EF.Functions.Collate(kind.Name, GermanCollation.Name))
            .ThenBy(kind => kind.Id);

    [Pure]
    private static List<GroupKindTool> ToolRowsOf(IEnumerable<GroupTool> tools) =>
        [.. tools.Select(tool => new GroupKindTool { Tool = tool })];

    [Pure]
    private static int CountOf(IReadOnlyDictionary<int, int> countsByKind, int groupKindId) =>
        countsByKind.TryGetValue(groupKindId, out var count) ? count : 0;

    [Pure]
    private static GroupKindDetails ToDetails(KindRow kind, int groupCount) =>
        new()
        {
            GroupKindId = kind.Id,
            Name = kind.Name,
            ArchivedOn = kind.ArchivedOn,
            GroupCount = groupCount,
            Tools = [.. kind.Tools.Order()],
        };

    private sealed record KindRow(
        int Id,
        string Name,
        DateOnly? ArchivedOn,
        IReadOnlyList<GroupTool> Tools
    );

    private sealed record UsageRow(int GroupKindId, int GroupCount);
}
