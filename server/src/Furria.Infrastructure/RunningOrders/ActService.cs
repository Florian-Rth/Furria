using System.Diagnostics.Contracts;
using System.Linq.Expressions;
using Furria.Application.Results;
using Furria.Application.RunningOrders;
using Furria.Application.Studio;
using Furria.Core.Club;
using Furria.Core.Groups;
using Furria.Core.RunningOrders;
using Furria.Core.Studio;
using Furria.Core.Ties;
using Furria.Infrastructure.Groups;
using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.RunningOrders;

public sealed class ActService
{
    private const string UnknownActMessage = "Diesen Auftritt gibt es nicht.";
    private const string ArchivedActMessage =
        "Ein archivierter Auftritt lässt sich nicht bearbeiten.";
    private const string AlreadyArchivedMessage = "Dieser Auftritt ist bereits archiviert.";
    private const string NotArchivedMessage = "Dieser Auftritt ist nicht archiviert.";
    private const string UnknownGroupMessage = "Diese Gruppe gibt es nicht mehr im Verzeichnis.";
    private const string ArchivedGroupMessage =
        "Eine archivierte Gruppe lässt sich keinem Auftritt zuordnen.";
    private const string ManagementGroupMessage =
        "Einer Verwaltungsgruppe lässt sich kein Auftritt zuordnen.";
    private const string ForeignGroupMessage =
        "Auftritte anderer Gruppen lassen sich hier nicht bearbeiten.";
    private const string UnknownWishMessage = "Diesen Wunsch gibt es für einen Auftritt nicht.";
    private const string PlannersWishesMessage =
        "Die Wünsche eines Auftritts legt die Ablaufplanung fest.";
    private const string RepeatedWishMessage = "Jeder Wunsch steht nur einmal an einem Auftritt.";
    private const string UnknownActKindMessage = "Diese Art gibt es nicht.";
    private const string ArchivedActKindMessage =
        "Eine archivierte Art lässt sich keinem Auftritt zuordnen.";
    private const string ArchivedOwnKindMessage =
        "Die Art dieses Ablaufpunkts ist archiviert. Stelle sie zuerst wieder her.";
    private const string ClosedSessionMessage =
        "Die Session dieses Auftritts ist vorbei, er bleibt so, wie er war.";

    private static readonly IReadOnlyDictionary<ActSessionProblem, string> SessionMessages =
        new Dictionary<ActSessionProblem, string>
        {
            [ActSessionProblem.PastSession] = "Eine vergangene Session lässt sich nicht wählen.",
            [ActSessionProblem.SessionOnTimelessAct] = "Ein Ablaufpunkt gehört zu keiner Session.",
        };

    private readonly AppDbContext _dbContext;
    private readonly ActCatalogue _catalogue;
    private readonly ActKindService _actKinds;
    private readonly GroupTools _groupTools;
    private readonly TimeProvider _timeProvider;

    public ActService(
        AppDbContext dbContext,
        ActCatalogue catalogue,
        ActKindService actKinds,
        GroupTools groupTools,
        TimeProvider timeProvider
    )
    {
        _dbContext = dbContext;
        _catalogue = catalogue;
        _actKinds = actKinds;
        _groupTools = groupTools;
        _timeProvider = timeProvider;
    }

    public async Task<SessionActsDetails> GetActsAsync(
        ActScope scope,
        int? sessionYear,
        CancellationToken ct
    )
    {
        var today = ClubClock.Today(_timeProvider);
        var relevantYear = ClubSession.RelevantYearOf(today);
        var shownYear = sessionYear ?? relevantYear;
        var withTimeless = !ActSession.IsClosed(shownYear, today);
        var rehearsalRoomGroupIds = _groupTools.GroupIdsWith(GroupTool.RehearsalRoom);
        var recordedYears = await _dbContext
            .Acts.AsNoTracking()
            .Where(WithinScope(scope, rehearsalRoomGroupIds))
            .Where(act => act.SessionYear != null)
            .Select(act => act.SessionYear!.Value)
            .Distinct()
            .ToListAsync(ct);

        return new SessionActsDetails
        {
            SessionYear = shownYear,
            SessionYears =
            [
                .. recordedYears
                    .Append(relevantYear)
                    .Append(shownYear)
                    .Distinct()
                    .OrderDescending(),
            ],
            Acts = await _catalogue.ActsOnAsync(
                ShownIn(scope, rehearsalRoomGroupIds, shownYear, withTimeless),
                today,
                ct
            ),
            Groups = scope.PlacesGroups ? await _catalogue.PlaceableGroupsAsync(ct) : [],
        };
    }

    public async Task FreezeClosedCastsAsync(CancellationToken ct)
    {
        var relevantYear = ClubSession.RelevantYearOf(ClubClock.Today(_timeProvider));
        var due = await _dbContext
            .Acts.Where(act =>
                act.SessionYear != null
                && act.SessionYear < relevantYear
                && act.CastFrozenAt == null
            )
            .ToListAsync(ct);

        foreach (var session in due.GroupBy(act => act.SessionYear!.Value))
            await FreezeAsync(session.Key, [.. session], ct);

        await _dbContext.SaveChangesAsync(ct);
    }

    public async Task<Result<int>> CreateAsync(
        ActScope scope,
        CreateActCommand command,
        CancellationToken ct
    )
    {
        var facts = command.Facts;
        if (!scope.Covers(await PlaceOfAsync(scope, facts.GroupId, ct)))
            return Result<int>.Forbidden(ForeignGroupMessage);
        if (!scope.SetsWishes && facts.Wishes.Count > 0)
            return Result<int>.Forbidden(PlannersWishesMessage);

        var today = ClubClock.Today(_timeProvider);
        var refusal =
            await RefusalOfAsync(facts, new Act(), today, ct)
            ?? await SpotHolderRefusalOfAsync(facts.GroupId, command.SpotHolderIds, today, ct);
        if (refusal is { } refused)
            return Result<int>.Validation(refused);

        var act = new Act();
        Apply(act, facts, await ActKindIdOfAsync(facts, ct), today);
        _dbContext.Acts.Add(act);
        _dbContext.Spots.AddRange(SpotsOf(act, command.SpotHolderIds));
        await _dbContext.SaveChangesAsync(ct);

        return Result<int>.Success(act.Id);
    }

    public async Task<Result> UpdateAsync(
        ActScope scope,
        UpdateActCommand command,
        CancellationToken ct
    )
    {
        var act = await _dbContext
            .Acts.Include(row => row.Wishes)
            .SingleOrDefaultAsync(row => row.Id == command.ActId, ct);
        if (act is null)
            return Result.NotFound(UnknownActMessage);
        var current = await PlaceOfAsync(scope, act.GroupId, ct);
        var edited =
            command.Facts.GroupId == act.GroupId
                ? current
                : await PlaceOfAsync(scope, command.Facts.GroupId, ct);
        if (!scope.AllowsEditing(current, edited))
            return Result.Forbidden(ForeignGroupMessage);
        if (!scope.SetsWishes && !KeepsTheWishes(act, command.Facts.Wishes))
            return Result.Forbidden(PlannersWishesMessage);
        if (act.ArchivedAt is not null)
            return Result.Conflict(ArchivedActMessage);

        var today = ClubClock.Today(_timeProvider);
        if (ActSession.IsClosed(act.SessionYear, today))
            return Result.Conflict(ClosedSessionMessage);

        var refusal = await RefusalOfAsync(command.Facts, act, today, ct);
        if (refusal is { } refused)
            return Result.Validation(refused);

        Apply(
            act,
            command.Facts with
            {
                SessionYear = command.Facts.SessionYear ?? act.SessionYear,
            },
            await ActKindIdOfAsync(command.Facts, ct),
            today
        );
        await _dbContext.SaveChangesAsync(ct);

        return Result.Success();
    }

    public async Task<Result> SetArchivedAsync(
        ActScope scope,
        SetActArchivedCommand command,
        CancellationToken ct
    )
    {
        var act = await _dbContext.Acts.SingleOrDefaultAsync(row => row.Id == command.ActId, ct);
        if (act is null)
            return Result.NotFound(UnknownActMessage);
        if (!scope.Covers(await PlaceOfAsync(scope, act.GroupId, ct)))
            return Result.Forbidden(ForeignGroupMessage);
        if (ActSession.IsClosed(act.SessionYear, ClubClock.Today(_timeProvider)))
            return Result.Conflict(ClosedSessionMessage);
        if (command.Archived == act.ArchivedAt is not null)
            return Result.Conflict(command.Archived ? AlreadyArchivedMessage : NotArchivedMessage);
        if (!command.Archived && await HasArchivedOwnKindAsync(act.ActKindId, ct))
            return Result.Conflict(ArchivedOwnKindMessage);

        act.ArchivedAt = command.Archived ? _timeProvider.GetUtcNow() : null;
        await _dbContext.SaveChangesAsync(ct);

        return Result.Success();
    }

    private Task<bool> HasArchivedOwnKindAsync(int? actKindId, CancellationToken ct) =>
        _dbContext
            .ActKinds.AsNoTracking()
            .AnyAsync(
                kind => kind.Id == actKindId && kind.GroupKindId == null && kind.ArchivedOn != null,
                ct
            );

    private async Task<ActPlace> PlaceOfAsync(ActScope scope, int? groupId, CancellationToken ct) =>
        new(
            groupId,
            scope.DependsOnRehearsalRoom(groupId)
                && await _groupTools.HasAsync(groupId, GroupTool.RehearsalRoom, ct)
        );

    private async Task<string?> RefusalOfAsync(
        ActFactsCommand facts,
        Act current,
        DateOnly today,
        CancellationToken ct
    ) =>
        WishRefusalOf(facts.Wishes)
        ?? SessionRefusalOf(facts, today)
        ?? await GroupRefusalOfAsync(facts.GroupId, current.GroupId, ct)
        ?? await ActKindRefusalOfAsync(facts, current.ActKindId, ct);

    private async Task<string?> ActKindRefusalOfAsync(
        ActFactsCommand facts,
        int? currentActKindId,
        CancellationToken ct
    )
    {
        if (facts.GroupId is not null || facts.ActKindId is not { } actKindId)
            return null;
        if (actKindId == currentActKindId)
            return null;

        var kind = await _dbContext
            .ActKinds.AsNoTracking()
            .Where(row => row.Id == actKindId)
            .Select(row => new { row.ArchivedOn })
            .SingleOrDefaultAsync(ct);

        return kind is null ? UnknownActKindMessage
            : kind.ArchivedOn is not null ? ArchivedActKindMessage
            : null;
    }

    private async Task<int?> ActKindIdOfAsync(ActFactsCommand facts, CancellationToken ct) =>
        facts.GroupId is { } groupId ? await _actKinds.OfGroupAsync(groupId, ct) : facts.ActKindId;

    private async Task<string?> SpotHolderRefusalOfAsync(
        int? groupId,
        IReadOnlyList<int> holderIds,
        DateOnly today,
        CancellationToken ct
    )
    {
        if (holderIds.Count == 0)
            return null;
        if (groupId is null)
            return SpotHolderRule.NotInGroupMessage;

        var membersHolding = await _dbContext
            .GroupMemberships.Where(Conferring.GroupMemberships(today))
            .Where(membership =>
                membership.GroupId == groupId && holderIds.Contains(membership.PersonId)
            )
            .Select(membership => membership.PersonId)
            .Distinct()
            .CountAsync(ct);

        return membersHolding == holderIds.Count ? null : SpotHolderRule.NotInGroupMessage;
    }

    private async Task FreezeAsync(int sessionYear, IReadOnlyList<Act> acts, CancellationToken ct)
    {
        var actIds = acts.Select(act => act.Id).ToList();
        var casts = await _catalogue.ActsOnAsync(
            act => actIds.Contains(act.Id),
            ActSession.CastFreezeDayOf(sessionYear),
            ct
        );
        var castOfAct = casts.ToDictionary(cast => cast.ActId, cast => cast.Cast);
        var frozenAt = _timeProvider.GetUtcNow();

        foreach (var act in acts)
        {
            act.CastFrozenAt = frozenAt;
            foreach (var member in castOfAct[act.Id])
                act.FrozenCast.Add(new FrozenCastMember { PersonId = member.PersonId });
        }
    }

    [Pure]
    private static Expression<Func<Act, bool>> ShownIn(
        ActScope scope,
        IQueryable<int> rehearsalRoomGroupIds,
        int sessionYear,
        bool withTimeless
    )
    {
        var groupIds = scope.GroupIds;
        var everyGroupsDances = scope.EveryGroupsDances;

        return act =>
            (
                groupIds == null
                || (
                    act.GroupId != null
                    && (
                        groupIds.Contains(act.GroupId.Value)
                        || (everyGroupsDances && rehearsalRoomGroupIds.Contains(act.GroupId.Value))
                    )
                )
            )
            && (act.GroupId == null || !act.Group!.IsManagementGroup)
            && (act.SessionYear == sessionYear || (withTimeless && act.SessionYear == null));
    }

    [Pure]
    private static IEnumerable<Spot> SpotsOf(Act act, IReadOnlyList<int> holderIds) =>
        holderIds.Select(
            (personId, index) =>
                new Spot
                {
                    Act = act,
                    Number = Spot.FirstNumber + index,
                    PersonId = personId,
                }
        );

    [Pure]
    private static bool KeepsTheWishes(Act act, IReadOnlyList<ActWishInput> wishes) =>
        wishes
            .Select(wish => (wish.Kind, wish.Strength))
            .ToHashSet()
            .SetEquals(act.Wishes.Select(wish => (wish.Kind, wish.Strength)));

    [Pure]
    private static string? SessionRefusalOf(ActFactsCommand facts, DateOnly today) =>
        ActSession.ProblemOf(facts.GroupId, facts.SessionYear, today) is { } problem
            ? SessionMessages[problem]
            : null;

    [Pure]
    private static Expression<Func<Act, bool>> WithinScope(
        ActScope scope,
        IQueryable<int> rehearsalRoomGroupIds
    )
    {
        if (scope.GroupIds is not { } groupIds)
            return _ => true;

        var everyGroupsDances = scope.EveryGroupsDances;

        return act =>
            act.GroupId != null
            && (
                groupIds.Contains(act.GroupId.Value)
                || (everyGroupsDances && rehearsalRoomGroupIds.Contains(act.GroupId.Value))
            );
    }

    [Pure]
    private static string? WishRefusalOf(IReadOnlyList<ActWishInput> wishes) =>
        wishes.Any(wish => !RunningOrderRuleKinds.ActWishKinds.Contains(wish.Kind))
            ? UnknownWishMessage
        : wishes.DistinctBy(wish => wish.Kind).Count() != wishes.Count ? RepeatedWishMessage
        : null;

    private async Task<string?> GroupRefusalOfAsync(
        int? groupId,
        int? currentGroupId,
        CancellationToken ct
    )
    {
        if (groupId is null || groupId == currentGroupId)
            return null;

        var group = await _dbContext
            .Groups.AsNoTracking()
            .Where(row => row.Id == groupId)
            .Select(row => new { row.ArchivedOn, row.IsManagementGroup })
            .SingleOrDefaultAsync(ct);

        return group is null ? UnknownGroupMessage
            : group.ArchivedOn is not null ? ArchivedGroupMessage
            : group.IsManagementGroup ? ManagementGroupMessage
            : null;
    }

    private static void Apply(Act act, ActFactsCommand facts, int? actKindId, DateOnly today)
    {
        act.Name = facts.Name.Trim();
        act.GroupId = facts.GroupId;
        act.ActKindId = actKindId;
        act.SessionYear = ActSession.YearFor(facts.GroupId, facts.SessionYear, today);
        SyncWishes(act, facts.Wishes);
    }

    private static void SyncWishes(Act act, IReadOnlyList<ActWishInput> wishes)
    {
        var wanted = wishes.ToDictionary(wish => wish.Kind, wish => wish.Strength);

        foreach (var stale in act.Wishes.Where(row => !wanted.ContainsKey(row.Kind)).ToList())
            act.Wishes.Remove(stale);

        foreach (var (kind, strength) in wanted)
        {
            var existing = act.Wishes.SingleOrDefault(row => row.Kind == kind);
            if (existing is null)
                act.Wishes.Add(new ActWish { Kind = kind, Strength = strength });
            else
                existing.Strength = strength;
        }
    }
}
