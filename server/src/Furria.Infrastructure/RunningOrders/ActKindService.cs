using System.Diagnostics.Contracts;
using Furria.Application.Results;
using Furria.Application.RunningOrders;
using Furria.Core.Club;
using Furria.Core.RunningOrders;
using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.RunningOrders;

public sealed class ActKindService
{
    private const int NoActKindId = 0;
    private const string UnknownKindMessage = "Diese Art gibt es nicht.";
    private const string DuplicateNameMessage = WriteConflictMessages.DuplicateActKind;
    private const string GroupKindNameMessage = "Eine Gruppenart heißt schon so.";
    private const string ArchivedKindMessage = "Eine archivierte Art kann nicht bearbeitet werden.";
    private const string AlreadyArchivedMessage = "Diese Art ist bereits archiviert.";
    private const string NotArchivedMessage = "Diese Art ist nicht archiviert.";
    private const string KindInUseMessage =
        "Diese Art ist in Benutzung. Ordne die Ablaufpunkte zuerst einer anderen Art zu.";
    private const string RenamedWithGroupKindMessage =
        "Eine Art aus einer Gruppenart wird mit der Gruppenart umbenannt.";
    private const string ArchivedWithGroupKindMessage =
        "Eine Art aus einer Gruppenart wird mit der Gruppenart archiviert.";
    private const string RestoredWithGroupKindMessage =
        "Eine Art aus einer Gruppenart wird mit der Gruppenart wiederhergestellt.";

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
                Spread = kind.SpreadStrength,
                ArchivedOn = kind.ArchivedOn,
            })
            .ToListAsync(ct);

    public async Task<Result<int>> CreateAsync(
        string name,
        RuleStrength? spread,
        CancellationToken ct
    )
    {
        if (await NameRefusalAsync(name, NoActKindId, ct) is { } refusal)
            return Result<int>.Conflict(refusal);

        var kind = new ActKind { Name = name, SpreadStrength = spread };
        _dbContext.ActKinds.Add(kind);

        var saved = await _dbContext.SaveOrConflictAsync(ct);
        if (!saved.IsSuccess)
            return Result<int>.Conflict(saved.Error.Message);

        return Result<int>.Success(kind.Id);
    }

    public async Task<Result> UpdateAsync(ActKindUpdateCommand command, CancellationToken ct)
    {
        var kind = await TrackedKindAsync(command.ActKindId, ct);

        if (kind is null)
            return Result.NotFound(UnknownKindMessage);

        if (kind.ArchivedOn is not null)
            return Result.Conflict(ArchivedKindMessage);

        if (await RenameRefusalAsync(kind, command.Name, ct) is { } refusal)
            return Result.Conflict(refusal);

        kind.Name = command.Name;
        kind.SpreadStrength = command.Spread;
        if (command.Spread is null)
            await ForgetPausesAsync(kind.Id, ct);

        return await _dbContext.SaveOrConflictAsync(ct);
    }

    public async Task<Result> ArchiveAsync(int actKindId, CancellationToken ct)
    {
        var kind = await TrackedKindAsync(actKindId, ct);

        if (kind is null)
            return Result.NotFound(UnknownKindMessage);

        if (kind.GroupKindId is not null)
            return Result.Conflict(ArchivedWithGroupKindMessage);

        if (kind.ArchivedOn is not null)
            return Result.Conflict(AlreadyArchivedMessage);

        if (await IsInUseAsync(actKindId, ct))
            return Result.Conflict(KindInUseMessage);

        kind.ArchivedOn = ClubClock.Today(_timeProvider);
        await _dbContext.SaveChangesAsync(ct);

        return Result.Success();
    }

    public async Task<Result> RestoreAsync(int actKindId, CancellationToken ct)
    {
        var kind = await TrackedKindAsync(actKindId, ct);

        if (kind is null)
            return Result.NotFound(UnknownKindMessage);

        if (kind.GroupKindId is not null)
            return Result.Conflict(RestoredWithGroupKindMessage);

        if (kind.ArchivedOn is null)
            return Result.Conflict(NotArchivedMessage);

        if (await NameRefusalAsync(kind.Name, actKindId, ct) is { } refusal)
            return Result.Conflict(refusal);

        kind.ArchivedOn = null;

        return await _dbContext.SaveOrConflictAsync(ct);
    }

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

    public async Task<IReadOnlyDictionary<int, ActKindReference>> OfGroupsAsync(
        IReadOnlyCollection<int> groupIds,
        CancellationToken ct
    ) =>
        await _dbContext
            .Groups.AsNoTracking()
            .Where(group => groupIds.Contains(group.Id))
            .SelectMany(
                group =>
                    _dbContext.ActKinds.Where(kind =>
                        kind.GroupKindId != null && kind.GroupKindId == group.GroupKindId
                    ),
                (group, kind) =>
                    new
                    {
                        GroupId = group.Id,
                        Kind = new ActKindReference { ActKindId = kind.Id, Name = kind.Name },
                    }
            )
            .ToDictionaryAsync(mirror => mirror.GroupId, mirror => mirror.Kind, ct);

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

    private async Task ForgetPausesAsync(int actKindId, CancellationToken ct) =>
        _dbContext.RunningOrderPausedKinds.RemoveRange(
            await _dbContext
                .RunningOrderPausedKinds.Where(paused => paused.ActKindId == actKindId)
                .ToListAsync(ct)
        );

    private Task<ActKind?> TrackedKindAsync(int actKindId, CancellationToken ct) =>
        _dbContext.ActKinds.SingleOrDefaultAsync(row => row.Id == actKindId, ct);

    private async Task<string?> RenameRefusalAsync(
        ActKind kind,
        string name,
        CancellationToken ct
    ) =>
        string.Equals(kind.Name, name, StringComparison.Ordinal) ? null
        : kind.GroupKindId is not null ? RenamedWithGroupKindMessage
        : await NameRefusalAsync(name, kind.Id, ct);

    private async Task<string?> NameRefusalAsync(
        string name,
        int exceptActKindId,
        CancellationToken ct
    )
    {
        var lowered = name.ToLowerInvariant();
        var heldByGroupKind = await _dbContext
            .ActKinds.AsNoTracking()
            .Where(row =>
                row.ArchivedOn == null && row.Id != exceptActKindId && row.Name.ToLower() == lowered
            )
            .Select(row => (bool?)(row.GroupKindId != null))
            .FirstOrDefaultAsync(ct);

        return NameRefusalOf(heldByGroupKind);
    }

    private Task<bool> IsInUseAsync(int actKindId, CancellationToken ct) =>
        _dbContext
            .Acts.AsNoTracking()
            .AnyAsync(act => act.ActKindId == actKindId && act.ArchivedAt == null, ct);

    private async Task<int?> MirrorOfAsync(int? groupKindId, CancellationToken ct) =>
        groupKindId is { } id
            ? await _dbContext
                .ActKinds.Where(kind => kind.GroupKindId == id)
                .Select(kind => (int?)kind.Id)
                .SingleOrDefaultAsync(ct)
            : null;

    [Pure]
    private static string? NameRefusalOf(bool? heldByGroupKind) =>
        heldByGroupKind switch
        {
            null => null,
            true => GroupKindNameMessage,
            false => DuplicateNameMessage,
        };
}
