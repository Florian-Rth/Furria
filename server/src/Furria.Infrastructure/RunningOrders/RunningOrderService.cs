using System.Diagnostics.Contracts;
using Furria.Application.LiveDirection;
using Furria.Application.Results;
using Furria.Application.RunningOrders;
using Furria.Core.Club;
using Furria.Core.LiveDirection;
using Furria.Core.RunningOrders;
using Furria.Infrastructure.Club;
using Furria.Infrastructure.LiveDirection;
using Furria.Infrastructure.Persistence;
using Furria.Infrastructure.Push;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.RunningOrders;

public sealed class RunningOrderService
{
    private const string UnknownEventMessage = "Diese Veranstaltung gibt es nicht.";
    private const string NoRunningOrderMessage = "Für diese Veranstaltung gibt es keinen Ablauf.";
    private const string UnknownActMessage = "Diesen Auftritt gibt es nicht.";
    private const string UnknownActKindMessage = "Diese Art gibt es nicht.";
    private const string ArchivedActMessage =
        "Ein archivierter Auftritt lässt sich nicht neu einplanen.";
    private const string UnknownWishMessage =
        "Dieser Wunsch gehört zu keinem Auftritt in diesem Ablauf.";
    private const string LiveMessage =
        "Der Abend ist gerade live, sein Ablauf lässt sich nicht löschen.";

    private static readonly IReadOnlyDictionary<
        AppearanceSessionProblem,
        string
    > AppearanceSessionMessages = new Dictionary<AppearanceSessionProblem, string>
    {
        [AppearanceSessionProblem.SessionEnded] =
            "Die Session dieses Auftritts ist vorbei, er lässt sich nicht mehr einplanen.",
        [AppearanceSessionProblem.OtherSession] =
            "Dieser Auftritt gehört zu einer anderen Session als die Veranstaltung.",
    };

    private static readonly IReadOnlyDictionary<RunningOrderShapeProblem, string> ShapeMessages =
        new Dictionary<RunningOrderShapeProblem, string>
        {
            [RunningOrderShapeProblem.DuplicateAct] = RunningOrderMessages.DuplicateAct,
            [RunningOrderShapeProblem.PositionsNotDense] =
                "Die Reihenfolge hat Lücken oder doppelte Plätze.",
            [RunningOrderShapeProblem.PinnedLineUnplaced] =
                "Eine festgesetzte Zeile braucht einen Platz im Ablauf.",
            [RunningOrderShapeProblem.BlockMemberUnplaced] =
                "Jeder Auftritt eines Blocks braucht einen Platz im Ablauf.",
            [RunningOrderShapeProblem.BlockNotContiguous] =
                "Die Auftritte eines Blocks stehen direkt hintereinander.",
            [RunningOrderShapeProblem.RuleShapeInvalid] = "Diese Regel ist unvollständig.",
            [RunningOrderShapeProblem.RuleSubjectMissing] =
                "Eine Regel nennt einen Auftritt, der nicht im Ablauf steht.",
        };

    private readonly AppDbContext _dbContext;
    private readonly ActCatalogue _catalogue;
    private readonly LivePushStaging _livePushes;
    private readonly PushOutboxSignal _pushSignal;
    private readonly TimeProvider _timeProvider;

    public RunningOrderService(
        AppDbContext dbContext,
        ActCatalogue catalogue,
        LivePushStaging livePushes,
        PushOutboxSignal pushSignal,
        TimeProvider timeProvider
    )
    {
        _dbContext = dbContext;
        _catalogue = catalogue;
        _livePushes = livePushes;
        _pushSignal = pushSignal;
        _timeProvider = timeProvider;
    }

    public async Task<IReadOnlyList<RunningOrderSummary>> GetRunningOrdersAsync(
        CancellationToken ct
    )
    {
        var rows = await _dbContext
            .RunningOrders.AsNoTracking()
            .OrderByDescending(order => order.CalendarEntry!.StartsAt)
            .ThenBy(order => order.CalendarEntryId)
            .Select(order => new
            {
                order.CalendarEntryId,
                order.CalendarEntry!.Title,
                order.CalendarEntry.StartsAt,
                IsDressRehearsal = order.CalendarEntry.Event != null
                    && order.CalendarEntry.Event.IsDressRehearsal,
            })
            .ToListAsync(ct);
        var eventIds = rows.Select(row => row.CalendarEntryId).ToList();
        var appearances = await _dbContext
            .Appearances.AsNoTracking()
            .Where(appearance => eventIds.Contains(appearance.CalendarEntryId))
            .OrderBy(appearance => appearance.Position == null)
            .ThenBy(appearance => appearance.Position)
            .ThenBy(appearance => appearance.Id)
            .Select(appearance => new { appearance.CalendarEntryId, appearance.ActId })
            .ToListAsync(ct);
        var actIdsByEvent = appearances.ToLookup(
            appearance => appearance.CalendarEntryId,
            appearance => appearance.ActId
        );

        return
        [
            .. rows.Select(row => new RunningOrderSummary
            {
                EventId = row.CalendarEntryId,
                Title = row.Title,
                StartsAt = row.StartsAt,
                IsDressRehearsal = row.IsDressRehearsal,
                ActIds = [.. actIdsByEvent[row.CalendarEntryId]],
            }),
        ];
    }

    public async Task<RunningOrderDetails?> GetRunningOrderAsync(int eventId, CancellationToken ct)
    {
        var order = await LoadAsync(eventId, ct, tracked: false);
        if (order is null)
            return null;

        return await DetailsOfAsync(
            order,
            await AppearancesOfAsync(eventId, ct, tracked: false),
            ct
        );
    }

    public async Task<EveningRunningOrderDetails> GetEveningRunningOrderAsync(
        int eventId,
        int viewerPersonId,
        CancellationToken ct
    )
    {
        var order = await _dbContext
            .RunningOrders.AsNoTracking()
            .Where(row => row.CalendarEntryId == eventId)
            .Select(row => new { row.ConfirmedAt, row.ChangedSinceConfirmed })
            .SingleOrDefaultAsync(ct);
        var placed = order is null
            ? []
            : InOrder(await AppearancesOfAsync(eventId, ct, tracked: false))
                .Where(line => line.Position is not null)
                .ToList();

        return new EveningRunningOrderDetails
        {
            EventId = eventId,
            IsConfirmed = order is { ConfirmedAt: not null, ChangedSinceConfirmed: false },
            Lines = await EveningLinesOfAsync(
                new EveningLinesQuery
                {
                    EventId = eventId,
                    Order = ActIdsOf(placed),
                    ViewerPersonId = viewerPersonId,
                },
                ct
            ),
        };
    }

    public async Task<IReadOnlyList<EveningRunningOrderLineDetails>> EveningLinesOfAsync(
        EveningLinesQuery query,
        CancellationToken ct
    )
    {
        var acts = await ActsOnEveningAsync(query.EventId, query.Order, ct);
        var viewerGroupIds = query.ViewerPersonId is { } personId
            ? await _dbContext
                .TiedGroupIds(personId, ClubClock.Today(_timeProvider))
                .ToHashSetAsync(ct)
            : [];

        return
        [
            .. query.Order.Select(
                (actId, index) =>
                    EveningLineOf(
                        acts[actId],
                        index,
                        IsOwn(acts[actId], query.ViewerPersonId, viewerGroupIds)
                    )
            ),
        ];
    }

    public async Task<IReadOnlySet<int>> SettledEventIdsAsync(
        IReadOnlyCollection<int> eventIds,
        CancellationToken ct
    )
    {
        var candidates = await _dbContext
            .RunningOrders.AsNoTracking()
            .Where(order =>
                eventIds.Contains(order.CalendarEntryId)
                && order.ConfirmedAt != null
                && !order.ChangedSinceConfirmed
                && _dbContext.Appearances.Any(appearance =>
                    appearance.CalendarEntryId == order.CalendarEntryId
                )
                && _dbContext.Appearances.All(appearance =>
                    appearance.CalendarEntryId != order.CalendarEntryId
                    || appearance.Position != null
                )
            )
            .Include(order => order.Rules)
            .Include(order => order.SuspendedWishes)
            .Include(order => order.PausedKinds)
            .AsSplitQuery()
            .ToListAsync(ct);
        var settled = new HashSet<int>();
        if (candidates.Count == 0)
            return settled;

        var spreadKinds = await SpreadKindsAsync(ct);
        foreach (var order in candidates)
            if (!HasConflicts(await FindingsOfAsync(order, spreadKinds, ct)))
                settled.Add(order.CalendarEntryId);

        return settled;
    }

    public async Task<Result<RunningOrderDetails>> SaveAsync(
        SaveRunningOrderCommand command,
        CancellationToken ct
    )
    {
        var result = await _dbContext.UnderLiveDirectionLockAsync(
            () => SaveLockedAsync(command, ct),
            ct
        );
        if (result.IsSuccess)
            _pushSignal.Ring();

        return result;
    }

    private async Task<Result<RunningOrderDetails>> SaveLockedAsync(
        SaveRunningOrderCommand command,
        CancellationToken ct
    )
    {
        if (!await IsEventAsync(command.EventId, ct))
            return Result<RunningOrderDetails>.NotFound(UnknownEventMessage);

        var order = await LoadAsync(command.EventId, ct, tracked: true);
        if (order?.Version != command.Version)
            return Result<RunningOrderDetails>.Conflict(WriteConflictMessages.ChangedMeanwhile);

        var appearances = await AppearancesOfAsync(command.EventId, ct, tracked: true);
        var refusal = await RefusalOfAsync(command.EventId, command.State, appearances, ct);
        if (refusal is { } refused)
            return Result<RunningOrderDetails>.Validation(refused);

        var liveEvening = await RealLiveEveningOfAsync(command.EventId, ct);
        if (liveEvening is not null)
        {
            if (!KeepsPlayedActs(liveEvening, appearances, command.State.Lines))
                return Result<RunningOrderDetails>.Validation(RunningOrderMessages.Played);

            liveEvening.Version++;
        }

        var placedBefore = PlacedActIdsOf(appearances);
        order ??= Created(command.EventId);
        Apply(order, command.State, KeptApartIdsOf(await SpreadKindsAsync(ct)));
        var kept = SyncAppearances(command.EventId, appearances, command.State.Lines);
        await _dbContext.SaveChangesAsync(ct);
        if (liveEvening is not null)
            await _livePushes.StageAsync(
                LiveStageOf(liveEvening, placedBefore, PlacedActIdsOf(command.State.Lines)),
                ct
            );

        return Result<RunningOrderDetails>.Success(await DetailsOfAsync(order, kept, ct));
    }

    public async Task<Result<RunningOrderDetails>> ConfirmAsync(
        int eventId,
        bool confirmed,
        CancellationToken ct
    )
    {
        var order = await LoadAsync(eventId, ct, tracked: true);
        if (order is null)
            return Result<RunningOrderDetails>.NotFound(NoRunningOrderMessage);

        order.ConfirmedAt = confirmed ? _timeProvider.GetUtcNow() : null;
        order.ChangedSinceConfirmed = false;
        await _dbContext.SaveChangesAsync(ct);

        return Result<RunningOrderDetails>.Success(
            await DetailsOfAsync(order, await AppearancesOfAsync(eventId, ct, tracked: false), ct)
        );
    }

    public async Task<Result> DeleteAsync(int eventId, CancellationToken ct)
    {
        var order = await _dbContext.RunningOrders.SingleOrDefaultAsync(
            row => row.CalendarEntryId == eventId,
            ct
        );
        if (order is null)
            return Result.NotFound(NoRunningOrderMessage);

        if (await RealLiveEveningOfAsync(eventId, ct) is not null)
            return Result.Conflict(LiveMessage);

        _dbContext.Appearances.RemoveRange(await AppearancesOfAsync(eventId, ct, tracked: true));
        _dbContext.RunningOrders.Remove(order);
        await _dbContext.SaveChangesAsync(ct);

        return Result.Success();
    }

    public async Task<Result<RunningOrderProposal>> SuggestAsync(
        SuggestRunningOrderCommand command,
        Action<RunningOrderProposal> improved,
        CancellationToken ct
    )
    {
        if (!await IsEventAsync(command.EventId, ct))
            return Result<RunningOrderProposal>.NotFound(UnknownEventMessage);

        var appearances = await AppearancesOfAsync(command.EventId, ct, tracked: false);
        var refusal = await RefusalOfAsync(command.EventId, command.State, appearances, ct);
        if (refusal is { } refused)
            return Result<RunningOrderProposal>.Validation(refused);

        var lines = command
            .State.Lines.Select(draft => new Appearance
            {
                CalendarEntryId = command.EventId,
                ActId = draft.ActId,
                Position = draft.Position,
                IsPinned = draft.IsPinned,
                BlockKey = draft.BlockKey,
            })
            .ToList();
        var rules = command
            .State.Rules.Select(draft => new RunningOrderRule
            {
                Kind = draft.Kind,
                Strength = draft.Strength,
                ActId = draft.ActId,
                OtherActId = draft.OtherActId,
            })
            .ToList();
        var acts = await ActsOnEveningAsync(command.EventId, ActIdsOf(lines), ct);
        var spreadKinds = SpreadKindsOf(
            await SpreadKindsAsync(ct),
            command.State.PausedActKindIds.ToHashSet()
        );
        var input = ReviewInputOf(
            acts,
            lines,
            rules,
            command.State.SuspendedActWishIds.ToHashSet(),
            spreadKinds
        );

        using var searchTime = new CancellationTokenSource(command.SearchTime, _timeProvider);
        using var stop = CancellationTokenSource.CreateLinkedTokenSource(searchTime.Token, ct);
        var search = new SuggestionSearch
        {
            Seed = [.. command.SeedActIds.Select(LineKey.OfAct)],
            Stop = stop.Token,
            Improved = improved,
        };

        return Result<RunningOrderProposal>.Success(
            RunningOrderSuggestion.ProposalFor(input, search)
        );
    }

    public async Task<Result> WithdrawFromUpcomingRunningOrdersAsync(
        int actId,
        CancellationToken ct
    )
    {
        var result = await _dbContext.UnderLiveDirectionLockAsync(
            () => WithdrawLockedAsync(actId, ct),
            ct
        );
        if (result.IsSuccess)
            _pushSignal.Ring();

        return result;
    }

    private async Task<Result> WithdrawLockedAsync(int actId, CancellationToken ct)
    {
        if (!await _dbContext.Acts.AnyAsync(act => act.Id == actId, ct))
            return Result.NotFound(UnknownActMessage);

        var today = ClubClock.Today(_timeProvider);
        var evenings = await _dbContext
            .Appearances.Where(appearance => appearance.ActId == actId)
            .Select(appearance => new
            {
                appearance.CalendarEntryId,
                appearance.CalendarEntry!.StartsAt,
            })
            .ToListAsync(ct);
        var wishIds = await _dbContext
            .ActWishes.Where(wish => wish.ActId == actId)
            .Select(wish => wish.Id)
            .ToListAsync(ct);

        var liveStages = new List<LivePushStage>();
        foreach (
            var evening in evenings.Where(evening => ClubClock.DayOf(evening.StartsAt) >= today)
        )
        {
            if (await WithdrawAsync(evening.CalendarEntryId, actId, wishIds, ct) is { } liveStage)
                liveStages.Add(liveStage);
        }

        await _dbContext.SaveChangesAsync(ct);
        foreach (var liveStage in liveStages)
            await _livePushes.StageAsync(liveStage, ct);

        return Result.Success();
    }

    public async Task<string?> LiveAddRefusalOfAsync(
        int eventId,
        IReadOnlyCollection<int> actIds,
        CancellationToken ct
    ) =>
        await ActsRefusalOfAsync(
            eventId,
            actIds.ToHashSet(),
            await AppearingActIdsAsync(eventId, ct),
            ct
        );

    public async Task PlaceLiveOrderAsync(
        int eventId,
        IReadOnlyList<int> order,
        CancellationToken ct
    )
    {
        var appearances = await AppearancesOfAsync(eventId, ct, tracked: true);
        var layout = LiveUpcomingOrder.LayoutOf([.. InOrder(appearances).Select(DraftOf)], order);
        SyncAppearances(eventId, appearances, layout);
        if (await LoadAsync(eventId, ct, tracked: true) is { } runningOrder)
            MarkChanged(runningOrder);

        await _dbContext.SaveChangesAsync(ct);
    }

    public async Task<LiveOrderDetails> ReadLiveOrderAsync(
        int eventId,
        IReadOnlyList<int> order,
        CancellationToken ct
    )
    {
        var runningOrder = await LoadAsync(eventId, ct, tracked: false);
        var eveningDay = await EveningDayOfAsync(eventId, ct);
        var addableIds = await AddableActIdsAsync(eventId, eveningDay, order, ct);
        var acts = await ActsOnEveningAsync(eventId, [.. order, .. addableIds], ct);
        var orderActs = order.ToDictionary(actId => actId, actId => acts[actId]);
        var rules = runningOrder?.Rules.OrderBy(rule => rule.Id).ToList() ?? [];
        var suspended = runningOrder is null ? new HashSet<int>() : SuspendedOf(runningOrder);
        var paused = runningOrder is null ? new HashSet<int>() : PausedOf(runningOrder);
        var spreadKinds = await SpreadKindsAsync(ct);
        var input = ReviewInputOf(
            orderActs,
            LiveLinesOf(eventId, order),
            rules,
            suspended,
            SpreadKindsOf(spreadKinds, paused)
        );

        return new LiveOrderDetails
        {
            Acts = orderActs,
            AddableActs = [.. addableIds.Select(actId => acts[actId])],
            Review = new LiveDirectionReviewDetails
            {
                Rules = [.. rules.Select(RuleDetailsOf)],
                ActWishes = ActWishDetailsOf(acts.Values, suspended),
                SpreadKinds = SpreadKindDetailsOf(spreadKinds, paused),
                Findings = [.. RunningOrderReview.FindingsOf(input).Select(LiveFindingDetailsOf)],
            },
        };
    }

    private async Task<IReadOnlyList<int>> AddableActIdsAsync(
        int eventId,
        DateOnly eveningDay,
        IReadOnlyList<int> order,
        CancellationToken ct
    )
    {
        var inOrder = order.ToArray();
        var appearing = (await AppearingActIdsAsync(eventId, ct)).ToArray();
        var eveningSession = ClubSession.RelevantYearOf(eveningDay);
        var candidates = await _dbContext
            .Acts.AsNoTracking()
            .Where(act =>
                !inOrder.Contains(act.Id)
                && (
                    appearing.Contains(act.Id)
                    || (
                        act.ArchivedAt == null
                        && (act.SessionYear == null || act.SessionYear == eveningSession)
                    )
                )
            )
            .OrderBy(act => EF.Functions.Collate(act.Name, GermanCollation.Name))
            .ThenBy(act => act.Id)
            .Select(act => new { act.Id, act.SessionYear })
            .ToListAsync(ct);
        var today = ClubClock.Today(_timeProvider);

        return
        [
            .. candidates
                .Where(act =>
                    appearing.Contains(act.Id)
                    || ActSession.AppearanceProblemOf(act.SessionYear, eveningDay, today) is null
                )
                .Select(act => act.Id),
        ];
    }

    private async Task<IReadOnlySet<int>> AppearingActIdsAsync(int eventId, CancellationToken ct) =>
        await _dbContext
            .Appearances.Where(appearance => appearance.CalendarEntryId == eventId)
            .Select(appearance => appearance.ActId)
            .ToHashSetAsync(ct);

    private async Task<LivePushStage?> WithdrawAsync(
        int eventId,
        int actId,
        IReadOnlyList<int> wishIds,
        CancellationToken ct
    )
    {
        var appearances = await AppearancesOfAsync(eventId, ct, tracked: true);
        var liveEvening = await RealLiveEveningOfAsync(eventId, ct);
        if (liveEvening is not null)
        {
            if (PlayedActIdsOf(liveEvening, appearances).Contains(actId))
                return null;

            liveEvening.Version++;
        }

        var placedBefore = PlacedActIdsOf(appearances);
        var liveStage = liveEvening is null
            ? null
            : LiveStageOf(
                liveEvening,
                placedBefore,
                [.. placedBefore.Where(placedActId => placedActId != actId)]
            );
        var leaving = appearances.Single(appearance => appearance.ActId == actId);
        _dbContext.Appearances.Remove(leaving);
        CloseGap([.. appearances.Where(appearance => appearance != leaving)], leaving);

        if (await LoadAsync(eventId, ct, tracked: true) is not { } order)
            return liveStage;

        MarkChanged(order);
        foreach (var rule in order.Rules.Where(rule => Names(rule, actId)).ToList())
            order.Rules.Remove(rule);
        foreach (
            var suspended in order
                .SuspendedWishes.Where(suspended => wishIds.Contains(suspended.ActWishId))
                .ToList()
        )
            order.SuspendedWishes.Remove(suspended);

        return liveStage;
    }

    private static void CloseGap(IReadOnlyList<Appearance> remaining, Appearance leaving)
    {
        if (leaving.Position is { } gap)
        {
            foreach (var appearance in remaining.Where(appearance => appearance.Position > gap))
                appearance.Position--;
        }

        if (leaving.BlockKey is not { } blockKey)
            return;

        var blockLeft = remaining.Where(appearance => appearance.BlockKey == blockKey).ToList();
        if (blockLeft.Count == 1)
            blockLeft[0].BlockKey = null;
    }

    private Task<LiveEvening?> RealLiveEveningOfAsync(int eventId, CancellationToken ct) =>
        _dbContext.LiveEvenings.SingleOrDefaultAsync(
            evening =>
                evening.CalendarEntryId == eventId && !evening.IsTrial && evening.EndedAt == null,
            ct
        );

    [Pure]
    private static IReadOnlyList<int> PlayedActIdsOf(
        LiveEvening liveEvening,
        IReadOnlyList<Appearance> appearances
    ) =>
        LiveStateMachine.PlayedOf(
            new LiveState(liveEvening.Phase, liveEvening.StageActId),
            PlacedActIdsOf(appearances)
        );

    [Pure]
    private static IReadOnlyList<int> PlacedActIdsOf(IReadOnlyList<Appearance> appearances) =>
        [
            .. InOrder(appearances)
                .Where(line => line.Position is not null)
                .Select(line => line.ActId),
        ];

    [Pure]
    private static IReadOnlyList<int> PlacedActIdsOf(IReadOnlyList<RunningOrderLineDraft> drafts) =>
        [
            .. drafts
                .Where(draft => draft.Position is not null)
                .OrderBy(draft => draft.Position)
                .Select(draft => draft.ActId),
        ];

    [Pure]
    private static LivePushStage LiveStageOf(
        LiveEvening liveEvening,
        IReadOnlyList<int> before,
        IReadOnlyList<int> after
    ) =>
        new()
        {
            LiveEveningId = liveEvening.Id,
            CalledActId = LivePushes.CalledActOf(
                new LiveState(liveEvening.Phase, liveEvening.StageActId),
                after
            ),
            NumberChanges = LivePushes.NumberChangesOf(before, after),
        };

    [Pure]
    private static bool KeepsPlayedActs(
        LiveEvening liveEvening,
        IReadOnlyList<Appearance> appearances,
        IReadOnlyList<RunningOrderLineDraft> drafts
    )
    {
        var played = PlayedActIdsOf(liveEvening, appearances);

        return drafts
            .Where(draft => draft.Position is not null)
            .OrderBy(draft => draft.Position)
            .Select(draft => draft.ActId)
            .Take(played.Count)
            .SequenceEqual(played);
    }

    [Pure]
    private static bool Names(RunningOrderRule rule, int actId) =>
        rule.ActId == actId || rule.OtherActId == actId;

    private Task<bool> IsEventAsync(int eventId, CancellationToken ct) =>
        _dbContext.Events.AnyAsync(row => row.CalendarEntryId == eventId, ct);

    private Task<RunningOrder?> LoadAsync(int eventId, CancellationToken ct, bool tracked)
    {
        var orders = tracked ? _dbContext.RunningOrders : _dbContext.RunningOrders.AsNoTracking();

        return orders
            .Include(order => order.Rules)
            .Include(order => order.SuspendedWishes)
            .Include(order => order.PausedKinds)
            .AsSplitQuery()
            .SingleOrDefaultAsync(order => order.CalendarEntryId == eventId, ct);
    }

    private async Task<List<Appearance>> AppearancesOfAsync(
        int eventId,
        CancellationToken ct,
        bool tracked
    )
    {
        var appearances = tracked ? _dbContext.Appearances : _dbContext.Appearances.AsNoTracking();

        return await appearances
            .Where(appearance => appearance.CalendarEntryId == eventId)
            .ToListAsync(ct);
    }

    private async Task<string?> RefusalOfAsync(
        int eventId,
        RunningOrderStateCommand state,
        IReadOnlyList<Appearance> existing,
        CancellationToken ct
    )
    {
        if (RunningOrderShape.ProblemOf(state.Lines, state.Rules) is { } problem)
            return ShapeMessages[problem];

        var actIds = state.Lines.Select(line => line.ActId).ToHashSet();
        var appearingBefore = existing.Select(appearance => appearance.ActId).ToHashSet();
        if (await ActsRefusalOfAsync(eventId, actIds, appearingBefore, ct) is { } refusedAct)
            return refusedAct;

        var pausedIds = state.PausedActKindIds.ToHashSet();
        if (pausedIds.Count > 0 && await CountActKindsAsync(pausedIds, ct) != pausedIds.Count)
            return UnknownActKindMessage;

        var suspendedIds = state.SuspendedActWishIds.ToHashSet();
        var knownWishes = await _dbContext.ActWishes.CountAsync(
            wish => suspendedIds.Contains(wish.Id) && actIds.Contains(wish.ActId),
            ct
        );

        return knownWishes == suspendedIds.Count ? null : UnknownWishMessage;
    }

    private async Task<string?> ActsRefusalOfAsync(
        int eventId,
        IReadOnlySet<int> actIds,
        IReadOnlySet<int> appearingBefore,
        CancellationToken ct
    )
    {
        var acts = await _dbContext
            .Acts.AsNoTracking()
            .Where(act => actIds.Contains(act.Id))
            .Select(act => new
            {
                act.Id,
                act.SessionYear,
                IsArchived = act.ArchivedAt != null,
            })
            .ToListAsync(ct);
        if (acts.Count != actIds.Count)
            return UnknownActMessage;

        var newcomers = acts.Where(act => !appearingBefore.Contains(act.Id)).ToList();
        if (newcomers.Any(act => act.IsArchived))
            return ArchivedActMessage;

        var newcomerSessions = newcomers.Select(act => act.SessionYear).ToList();

        return await SessionRefusalOfAsync(eventId, newcomerSessions, ct);
    }

    private Task<int> CountActKindsAsync(IReadOnlySet<int> actKindIds, CancellationToken ct) =>
        _dbContext.ActKinds.CountAsync(kind => actKindIds.Contains(kind.Id), ct);

    private async Task<string?> SessionRefusalOfAsync(
        int eventId,
        IReadOnlyList<int?> sessionYears,
        CancellationToken ct
    )
    {
        if (sessionYears.All(sessionYear => sessionYear is null))
            return null;

        var eveningDay = await EveningDayOfAsync(eventId, ct);
        var today = ClubClock.Today(_timeProvider);

        return
            sessionYears
                .Select(sessionYear =>
                    ActSession.AppearanceProblemOf(sessionYear, eveningDay, today)
                )
                .FirstOrDefault(found => found is not null)
                is { } problem
            ? AppearanceSessionMessages[problem]
            : null;
    }

    private RunningOrder Created(int eventId)
    {
        var order = new RunningOrder { CalendarEntryId = eventId };
        _dbContext.RunningOrders.Add(order);

        return order;
    }

    private async Task<DateOnly> EveningDayOfAsync(int eventId, CancellationToken ct) =>
        ClubClock.DayOf(
            await _dbContext
                .CalendarEntries.Where(entry => entry.Id == eventId)
                .Select(entry => entry.StartsAt)
                .SingleAsync(ct)
        );

    private List<Appearance> SyncAppearances(
        int eventId,
        List<Appearance> appearances,
        IReadOnlyList<RunningOrderLineDraft> drafts
    )
    {
        var wanted = drafts.Select(draft => draft.ActId).ToHashSet();
        _dbContext.Appearances.RemoveRange(
            appearances.Where(appearance => !wanted.Contains(appearance.ActId))
        );
        var kept = appearances
            .Where(appearance => wanted.Contains(appearance.ActId))
            .ToDictionary(appearance => appearance.ActId);

        foreach (var draft in drafts)
        {
            if (!kept.TryGetValue(draft.ActId, out var appearance))
            {
                appearance = new Appearance { CalendarEntryId = eventId, ActId = draft.ActId };
                _dbContext.Appearances.Add(appearance);
                kept.Add(draft.ActId, appearance);
            }

            appearance.Position = draft.Position;
            appearance.IsPinned = draft.IsPinned;
            appearance.BlockKey = draft.BlockKey;
        }

        return [.. kept.Values];
    }

    private static void MarkChanged(RunningOrder order)
    {
        order.Version++;
        order.ChangedSinceConfirmed = order.ConfirmedAt is not null;
    }

    private static void Apply(
        RunningOrder order,
        RunningOrderStateCommand state,
        IReadOnlySet<int> keptApartIds
    )
    {
        MarkChanged(order);
        order.Rules.Clear();
        foreach (var draft in state.Rules)
            order.Rules.Add(
                new RunningOrderRule
                {
                    Kind = draft.Kind,
                    Strength = draft.Strength,
                    ActId = draft.ActId,
                    OtherActId = draft.OtherActId,
                }
            );
        SyncSuspendedWishes(order, state.SuspendedActWishIds.ToHashSet());
        SyncPausedKinds(order, state.PausedActKindIds.Where(keptApartIds.Contains).ToHashSet());
    }

    private static void SyncSuspendedWishes(RunningOrder order, IReadOnlySet<int> actWishIds)
    {
        foreach (
            var stale in order
                .SuspendedWishes.Where(wish => !actWishIds.Contains(wish.ActWishId))
                .ToList()
        )
            order.SuspendedWishes.Remove(stale);

        var kept = order.SuspendedWishes.Select(wish => wish.ActWishId).ToHashSet();
        foreach (var actWishId in actWishIds.Where(id => !kept.Contains(id)))
            order.SuspendedWishes.Add(new RunningOrderSuspendedWish { ActWishId = actWishId });
    }

    private static void SyncPausedKinds(RunningOrder order, IReadOnlySet<int> actKindIds)
    {
        foreach (
            var stale in order
                .PausedKinds.Where(paused => !actKindIds.Contains(paused.ActKindId))
                .ToList()
        )
            order.PausedKinds.Remove(stale);

        var kept = order.PausedKinds.Select(paused => paused.ActKindId).ToHashSet();
        foreach (var actKindId in actKindIds.Where(id => !kept.Contains(id)))
            order.PausedKinds.Add(new RunningOrderPausedKind { ActKindId = actKindId });
    }

    private async Task<IReadOnlyList<RunningOrderFinding>> FindingsOfAsync(
        RunningOrder order,
        IReadOnlyList<SpreadKindRow> spreadKinds,
        CancellationToken ct
    )
    {
        var lines = InOrder(await AppearancesOfAsync(order.CalendarEntryId, ct, tracked: false));
        var acts = await ActsOnEveningAsync(order.CalendarEntryId, ActIdsOf(lines), ct);
        var input = ReviewInputOf(
            acts,
            lines,
            [.. order.Rules],
            SuspendedOf(order),
            SpreadKindsOf(spreadKinds, PausedOf(order))
        );

        return RunningOrderReview.FindingsOf(input);
    }

    private async Task<IReadOnlyList<SpreadKindRow>> SpreadKindsAsync(CancellationToken ct) =>
        await _dbContext
            .ActKinds.AsNoTracking()
            .Where(kind => kind.SpreadStrength != null)
            .OrderBy(kind => kind.GroupKindId == null)
            .ThenBy(kind => EF.Functions.Collate(kind.Name, GermanCollation.Name))
            .ThenBy(kind => kind.Id)
            .Select(kind => new SpreadKindRow(kind.Id, kind.Name, kind.SpreadStrength!.Value))
            .ToListAsync(ct);

    private async Task<RunningOrderDetails> DetailsOfAsync(
        RunningOrder order,
        IReadOnlyList<Appearance> appearances,
        CancellationToken ct
    )
    {
        var lines = InOrder(appearances);
        var acts = await ActsOnEveningAsync(order.CalendarEntryId, ActIdsOf(lines), ct);
        var suspended = SuspendedOf(order);
        var paused = PausedOf(order);
        var spreadKinds = await SpreadKindsAsync(ct);
        var input = ReviewInputOf(
            acts,
            lines,
            [.. order.Rules],
            suspended,
            SpreadKindsOf(spreadKinds, paused)
        );
        var lineIds = lines.ToDictionary(KeyOf, line => line.Id);

        return new RunningOrderDetails
        {
            EventId = order.CalendarEntryId,
            Version = order.Version,
            ConfirmedAt = order.ConfirmedAt,
            ChangedSinceConfirmed = order.ChangedSinceConfirmed,
            Lines = [.. lines.Select(line => LineDetailsOf(line, acts))],
            Rules = [.. order.Rules.OrderBy(rule => rule.Id).Select(RuleDetailsOf)],
            ActWishes = ActWishDetailsOf(acts.Values, suspended),
            SpreadKinds = SpreadKindDetailsOf(spreadKinds, paused),
            Findings =
            [
                .. RunningOrderReview
                    .FindingsOf(input)
                    .Select(finding => FindingDetailsOf(finding, lineIds)),
            ],
        };
    }

    private async Task<IReadOnlyDictionary<int, ActSummary>> ActsOnEveningAsync(
        int eventId,
        IReadOnlyCollection<int> actIds,
        CancellationToken ct
    )
    {
        var eveningDay = await EveningDayOfAsync(eventId, ct);
        var absent = await _dbContext
            .AttendanceResponses.Where(response =>
                response.CalendarEntryId == eventId && response.Answer == AttendanceAnswer.No
            )
            .Select(response => response.PersonId)
            .ToListAsync(ct);
        var acts = await _catalogue.ActsOnAsync(act => actIds.Contains(act.Id), eveningDay, ct);
        var absentIds = absent.ToHashSet();

        return acts.ToDictionary(act => act.ActId, act => WithAbsences(act, absentIds));
    }

    [Pure]
    private static IReadOnlyList<Appearance> InOrder(IReadOnlyList<Appearance> appearances) =>
        [
            .. appearances
                .OrderBy(appearance => appearance.Position is null)
                .ThenBy(appearance => appearance.Position)
                .ThenBy(appearance => appearance.Id),
        ];

    [Pure]
    private static IReadOnlySet<int> SuspendedOf(RunningOrder order) =>
        order.SuspendedWishes.Select(wish => wish.ActWishId).ToHashSet();

    [Pure]
    private static IReadOnlySet<int> PausedOf(RunningOrder order) =>
        order.PausedKinds.Select(paused => paused.ActKindId).ToHashSet();

    [Pure]
    private static IReadOnlySet<int> KeptApartIdsOf(IReadOnlyList<SpreadKindRow> spreadKinds) =>
        spreadKinds.Select(kind => kind.ActKindId).ToHashSet();

    [Pure]
    private static IReadOnlyList<SpreadKind> SpreadKindsOf(
        IReadOnlyList<SpreadKindRow> spreadKinds,
        IReadOnlySet<int> paused
    ) =>
        [
            .. spreadKinds
                .Where(kind => !paused.Contains(kind.ActKindId))
                .Select(kind => new SpreadKind(kind.ActKindId, kind.Spread)),
        ];

    [Pure]
    private static IReadOnlyList<RunningOrderSpreadKindDetails> SpreadKindDetailsOf(
        IReadOnlyList<SpreadKindRow> spreadKinds,
        IReadOnlySet<int> paused
    ) =>
        [
            .. spreadKinds.Select(kind => new RunningOrderSpreadKindDetails
            {
                ActKindId = kind.ActKindId,
                Name = kind.Name,
                Spread = kind.Spread,
                IsPaused = paused.Contains(kind.ActKindId),
            }),
        ];

    [Pure]
    private static bool HasConflicts(IEnumerable<RunningOrderFinding> findings) =>
        findings.Any(finding => finding.Severity == FindingSeverity.Conflict);

    [Pure]
    private static ActSummary WithAbsences(ActSummary act, IReadOnlySet<int> absent) =>
        act with
        {
            Cast =
            [
                .. act.Cast.Select(member =>
                    member with
                    {
                        IsAbsent = absent.Contains(member.PersonId),
                    }
                ),
            ],
        };

    [Pure]
    private static RunningOrderReviewInput ReviewInputOf(
        IReadOnlyDictionary<int, ActSummary> acts,
        IReadOnlyList<Appearance> lines,
        IReadOnlyList<RunningOrderRule> rules,
        IReadOnlySet<int> suspended,
        IReadOnlyList<SpreadKind> spreadKinds
    ) =>
        new()
        {
            Lines = [.. lines.Select(line => ReviewLineOf(line, acts))],
            SpreadKinds = spreadKinds,
            Rules =
            [
                .. rules.Select(rule => new ReviewRule
                {
                    Kind = rule.Kind,
                    Strength = rule.Strength,
                    ActId = rule.ActId,
                    OtherActId = rule.OtherActId,
                    RuleId = rule.Id == 0 ? null : rule.Id,
                    ActWishId = null,
                }),
                .. acts
                    .Values.SelectMany(act => act.Wishes)
                    .Where(wish => !suspended.Contains(wish.ActWishId))
                    .Select(wish => new ReviewRule
                    {
                        Kind = wish.Kind,
                        Strength = wish.Strength,
                        ActId = wish.ActId,
                        OtherActId = null,
                        RuleId = null,
                        ActWishId = wish.ActWishId,
                    }),
            ],
        };

    [Pure]
    private static ReviewLine ReviewLineOf(
        Appearance line,
        IReadOnlyDictionary<int, ActSummary> acts
    )
    {
        var act = acts[line.ActId];

        return new ReviewLine
        {
            Key = KeyOf(line),
            ActKindId = act.ActKind?.ActKindId,
            HasGroup = act.Group is not null,
            Position = line.Position,
            IsPinned = line.IsPinned,
            BlockKey = line.BlockKey,
            Cast =
            [
                .. act.Cast.Select(member => new ReviewCastMember(
                    member.PersonId,
                    member.IsAbsent
                )),
            ],
        };
    }

    [Pure]
    private static LineKey KeyOf(Appearance line) => LineKey.OfAct(line.ActId);

    [Pure]
    private static RunningOrderLineDetails LineDetailsOf(
        Appearance line,
        IReadOnlyDictionary<int, ActSummary> acts
    ) =>
        new()
        {
            LineId = line.Id,
            Act = ActDetailsOf(acts[line.ActId]),
            Position = line.Position,
            IsPinned = line.IsPinned,
            BlockKey = line.BlockKey,
        };

    [Pure]
    private static EveningRunningOrderLineDetails EveningLineOf(
        ActSummary act,
        int position,
        bool isOwn
    ) =>
        new()
        {
            ActId = act.ActId,
            Name = act.Name,
            ActKind = act.ActKind,
            Group = act.Group,
            Position = position,
            IsOwn = isOwn,
        };

    [Pure]
    private static bool IsOwn(
        ActSummary act,
        int? viewerPersonId,
        IReadOnlySet<int> viewerGroupIds
    ) =>
        act.Group is { } group && viewerGroupIds.Contains(group.GroupId)
        || viewerPersonId is not null && act.Cast.Any(member => member.PersonId == viewerPersonId);

    [Pure]
    private static RunningOrderActDetails ActDetailsOf(ActSummary act) =>
        new()
        {
            ActId = act.ActId,
            Name = act.Name,
            ActKind = act.ActKind,
            Group = act.Group,
            Cast = act.Cast,
        };

    [Pure]
    private static RunningOrderRuleDetails RuleDetailsOf(RunningOrderRule rule) =>
        new()
        {
            RuleId = rule.Id,
            Kind = rule.Kind,
            Strength = rule.Strength,
            ActId = rule.ActId,
            OtherActId = rule.OtherActId,
        };

    [Pure]
    private static RunningOrderFindingDetails FindingDetailsOf(
        RunningOrderFinding finding,
        IReadOnlyDictionary<LineKey, int> lineIds
    ) =>
        new()
        {
            Kind = finding.Kind,
            Severity = finding.Severity,
            LineIds = [.. finding.Lines.Select(key => lineIds[key])],
            PersonIds = finding.PersonIds,
            RuleId = finding.RuleId,
            ActWishId = finding.ActWishId,
            ActKindId = finding.ActKindId,
        };

    [Pure]
    private static IReadOnlyList<int> ActIdsOf(IReadOnlyList<Appearance> lines) =>
        [.. lines.Select(line => line.ActId)];

    [Pure]
    private static RunningOrderLineDraft DraftOf(Appearance appearance) =>
        new()
        {
            ActId = appearance.ActId,
            Position = appearance.Position,
            IsPinned = appearance.IsPinned,
            BlockKey = appearance.BlockKey,
        };

    [Pure]
    private static IReadOnlyList<Appearance> LiveLinesOf(int eventId, IReadOnlyList<int> order) =>
        [
            .. order.Select(
                (actId, position) =>
                    new Appearance
                    {
                        CalendarEntryId = eventId,
                        ActId = actId,
                        Position = position,
                    }
            ),
        ];

    [Pure]
    private static IReadOnlyList<RunningOrderActWishDetails> ActWishDetailsOf(
        IEnumerable<ActSummary> acts,
        IReadOnlySet<int> suspended
    ) =>
        [
            .. acts.SelectMany(act => act.Wishes)
                .OrderBy(wish => wish.ActWishId)
                .Select(wish => new RunningOrderActWishDetails
                {
                    Wish = wish,
                    IsSuspended = suspended.Contains(wish.ActWishId),
                }),
        ];

    [Pure]
    private static LiveDirectionFindingDetails LiveFindingDetailsOf(RunningOrderFinding finding) =>
        new()
        {
            Kind = finding.Kind,
            Severity = finding.Severity,
            ActIds = [.. finding.Lines.Select(key => key.ActId)],
            PersonIds = finding.PersonIds,
            RuleId = finding.RuleId,
            ActWishId = finding.ActWishId,
            ActKindId = finding.ActKindId,
        };

    private sealed record SpreadKindRow(int ActKindId, string Name, RuleStrength Spread);
}
