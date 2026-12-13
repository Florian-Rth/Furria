using System.Diagnostics.Contracts;
using Furria.Application.LiveDirection;
using Furria.Application.Results;
using Furria.Application.RunningOrders;
using Furria.Core.Club;
using Furria.Core.LiveDirection;
using Furria.Infrastructure.Persistence;
using Furria.Infrastructure.Push;
using Furria.Infrastructure.RunningOrders;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.LiveDirection;

public sealed class LiveEveningService
{
    private const string UnknownEventMessage = "Diese Veranstaltung gibt es nicht.";
    private const string UnknownEveningMessage = "Dieser Abend ist nicht mehr live.";
    private const string CancelledMessage = "Diese Veranstaltung ist abgesagt.";
    private const string NoOrderMessage = "Noch kein Ablauf.";
    private const string TrialOnlyMessage =
        "Eine Veranstaltung in Vorbereitung läuft nur als Probelauf.";
    private const string AlreadyLiveMessage =
        "Diese Veranstaltung ist gerade live, ein Probelauf ist erst danach möglich.";

    private static readonly IReadOnlyDictionary<LiveUpcomingProblem, string> UpcomingMessages =
        new Dictionary<LiveUpcomingProblem, string>
        {
            [LiveUpcomingProblem.DuplicateAct] = RunningOrderMessages.DuplicateAct,
            [LiveUpcomingProblem.PlayedAct] = RunningOrderMessages.Played,
        };

    private readonly AppDbContext _dbContext;
    private readonly RunningOrderService _runningOrders;
    private readonly LivePushStaging _livePushes;
    private readonly PushOutboxSignal _pushSignal;
    private readonly TimeProvider _timeProvider;

    public LiveEveningService(
        AppDbContext dbContext,
        RunningOrderService runningOrders,
        LivePushStaging livePushes,
        PushOutboxSignal pushSignal,
        TimeProvider timeProvider
    )
    {
        _dbContext = dbContext;
        _runningOrders = runningOrders;
        _livePushes = livePushes;
        _pushSignal = pushSignal;
        _timeProvider = timeProvider;
    }

    public async Task<IReadOnlyList<LiveDirectionEventSummary>> GetEventsAsync(CancellationToken ct)
    {
        var events = await EventRows().Where(row => row.CancelledAt == null).ToListAsync(ct);
        var placedEventIds = await _dbContext
            .Appearances.Where(appearance => appearance.Position != null)
            .Select(appearance => appearance.CalendarEntryId)
            .Distinct()
            .ToHashSetAsync(ct);
        var liveEvenings = await _dbContext
            .LiveEvenings.Where(evening => evening.EndedAt == null)
            .ToDictionaryAsync(evening => evening.CalendarEntryId, evening => evening.IsTrial, ct);
        var today = ClubClock.Today(_timeProvider);

        return
        [
            .. events
                .Select(row => new LiveDirectionEventSummary
                {
                    EventId = row.EventId,
                    Title = row.Title,
                    StartsAt = row.StartsAt,
                    State = StateOf(
                        row,
                        placedEventIds.Contains(row.EventId),
                        liveEvenings.TryGetValue(row.EventId, out var isTrial) ? isTrial : null
                    ),
                })
                .OrderBy(summary => ListingRankOf(summary, today))
                .ThenBy(summary =>
                    IsComing(summary, today) ? summary.StartsAt.Ticks : -summary.StartsAt.Ticks
                )
                .ThenBy(summary => summary.EventId),
        ];
    }

    public async Task<LiveDirectionEventSummary?> NextToRunAsync(CancellationToken ct)
    {
        var from = ClubClock.StartOfDay(ClubClock.Today(_timeProvider));
        var row = await EventRows()
            .Where(row =>
                row.CancelledAt == null
                && row.StartsAt >= from
                && _dbContext.Appearances.Any(appearance =>
                    appearance.CalendarEntryId == row.EventId && appearance.Position != null
                )
            )
            .OrderBy(row => row.StartsAt)
            .ThenBy(row => row.EventId)
            .FirstOrDefaultAsync(ct);

        return row is null
            ? null
            : new LiveDirectionEventSummary
            {
                EventId = row.EventId,
                Title = row.Title,
                StartsAt = row.StartsAt,
                State = StateOf(row, hasOrder: true, liveIsTrial: null),
            };
    }

    public async Task<LiveDirectionEventDetails?> GetEventAsync(int eventId, CancellationToken ct)
    {
        var row = await EventRows().SingleOrDefaultAsync(row => row.EventId == eventId, ct);

        return row is null ? null : await DetailsOfAsync(row, ct);
    }

    public Task<Result<LiveDirectionEventDetails>> StartAsync(
        StartLiveEveningCommand command,
        CancellationToken ct
    ) =>
        AnsweredAsync(
            _dbContext.UnderLiveDirectionLockAsync(() => StartLockedAsync(command, ct), ct),
            ct
        );

    public Task<Result<LiveDirectionEventDetails>> NextAsync(
        int liveEveningId,
        int version,
        CancellationToken ct
    ) =>
        StepAsync(new LiveStep(liveEveningId, version, LiveStateMachine.Next, CallsNext: true), ct);

    public Task<Result<LiveDirectionEventDetails>> BackAsync(
        int liveEveningId,
        int version,
        CancellationToken ct
    ) =>
        StepAsync(
            new LiveStep(liveEveningId, version, LiveStateMachine.Back, CallsNext: false),
            ct
        );

    public Task<Result<LiveDirectionEventDetails>> EndAsync(
        int liveEveningId,
        int version,
        CancellationToken ct
    ) =>
        StepAsync(
            new LiveStep(
                liveEveningId,
                version,
                (state, _) => LiveStateMachine.End(state),
                CallsNext: false
            ),
            ct
        );

    public Task<Result<LiveDirectionEventDetails>> ReplaceUpcomingAsync(
        ReplaceLiveUpcomingCommand command,
        CancellationToken ct
    ) =>
        AnsweredAsync(
            _dbContext.UnderLiveDirectionLockAsync(
                () => ReplaceUpcomingLockedAsync(command, ct),
                ct
            ),
            ct
        );

    private async Task<Result<LiveDirectionEventDetails>> AnsweredAsync(
        Task<Result<int>> command,
        CancellationToken ct
    )
    {
        var result = await command;
        if (!result.IsSuccess)
            return Result<LiveDirectionEventDetails>.Carrying(result);

        _pushSignal.Ring();

        var row = await EventRows().SingleAsync(row => row.EventId == result.Value, ct);

        return Result<LiveDirectionEventDetails>.Success(await DetailsOfAsync(row, ct));
    }

    private async Task<Result<int>> ReplaceUpcomingLockedAsync(
        ReplaceLiveUpcomingCommand command,
        CancellationToken ct
    )
    {
        var evening = await _dbContext
            .LiveEvenings.Include(evening => evening.Lines)
            .SingleOrDefaultAsync(evening => evening.Id == command.LiveEveningId, ct);
        if (evening is null)
            return Result<int>.NotFound(UnknownEveningMessage);

        if (evening.Version != command.Version)
            return Result<int>.Conflict(WriteConflictMessages.ChangedMeanwhile);

        if (evening.EndedAt is not null)
            return Result<int>.Conflict(UnknownEveningMessage);

        var order = await _dbContext.OrderOfAsync(evening, ct);
        var played = LiveStateMachine.PlayedOf(StateOf(evening), order);
        if (await UpcomingRefusalOfAsync(evening, order, played, command.ActIds, ct) is { } refusal)
            return Result<int>.Validation(refusal);

        IReadOnlyList<int> replaced = [.. played, .. command.ActIds];
        if (!replaced.SequenceEqual(order))
        {
            await PlaceAsync(evening, replaced, ct);
            await _livePushes.StageAsync(
                new LivePushStage
                {
                    LiveEveningId = evening.Id,
                    CalledActId = LivePushes.CalledActOf(StateOf(evening), replaced),
                    NumberChanges = LivePushes.NumberChangesOf(order, replaced),
                },
                ct
            );
        }

        return Result<int>.Success(evening.CalendarEntryId);
    }

    private async Task<string?> UpcomingRefusalOfAsync(
        LiveEvening evening,
        IReadOnlyList<int> order,
        IReadOnlyList<int> played,
        IReadOnlyList<int> upcoming,
        CancellationToken ct
    )
    {
        if (LiveUpcomingOrder.ProblemOf(played, upcoming) is { } problem)
            return UpcomingMessages[problem];

        var added = upcoming.Except(order).ToList();

        return added.Count == 0
            ? null
            : await _runningOrders.LiveAddRefusalOfAsync(evening.CalendarEntryId, added, ct);
    }

    private async Task PlaceAsync(
        LiveEvening evening,
        IReadOnlyList<int> order,
        CancellationToken ct
    )
    {
        evening.Version++;
        if (!evening.IsTrial)
        {
            await _runningOrders.PlaceLiveOrderAsync(evening.CalendarEntryId, order, ct);
            return;
        }

        evening.Lines.Clear();
        await _dbContext.SaveChangesAsync(ct);
        foreach (var line in TrialCopyOf(order))
            evening.Lines.Add(line);
        await _dbContext.SaveChangesAsync(ct);
    }

    private async Task<Result<int>> StartLockedAsync(
        StartLiveEveningCommand command,
        CancellationToken ct
    )
    {
        var row = await EventRows().SingleOrDefaultAsync(row => row.EventId == command.EventId, ct);
        if (row is null)
            return Result<int>.NotFound(UnknownEventMessage);

        var order = await _dbContext.PlacedOrderOfAsync(command.EventId, ct);
        if (StartRefusalOf(row, order, command.IsTrial) is { } refusal)
            return Result<int>.Validation(refusal);

        var existing = await _dbContext.LiveEvenings.SingleOrDefaultAsync(
            evening => evening.CalendarEntryId == command.EventId,
            ct
        );
        if (existing is { EndedAt: null } && existing.IsTrial == command.IsTrial)
            return Result<int>.Success(row.EventId);

        if (existing is { EndedAt: null, IsTrial: false })
            return Result<int>.Conflict(AlreadyLiveMessage);

        if (!command.IsTrial && await OtherLiveTitleAsync(command.EventId, ct) is { } liveTitle)
            return Result<int>.Conflict(LiveElsewhereOf(liveTitle));

        var started = Started(command, order);
        await ReplaceAsync(existing, started, ct);
        await _livePushes.StageAsync(
            new LivePushStage
            {
                LiveEveningId = started.Id,
                CalledActId = LivePushes.CalledActOf(LiveState.Started, order),
                NumberChanges = [],
                AnnouncesStart = true,
            },
            ct
        );

        return Result<int>.Success(row.EventId);
    }

    private async Task ReplaceAsync(
        LiveEvening? existing,
        LiveEvening started,
        CancellationToken ct
    )
    {
        if (existing is not null)
        {
            _dbContext.LiveEvenings.Remove(existing);
            await _dbContext.SaveChangesAsync(ct);
        }

        _dbContext.LiveEvenings.Add(started);
        await _dbContext.SaveChangesAsync(ct);
    }

    private LiveEvening Started(StartLiveEveningCommand command, IReadOnlyList<int> order) =>
        new()
        {
            CalendarEntryId = command.EventId,
            IsTrial = command.IsTrial,
            StartedByAccountId = command.StartedByAccountId,
            Phase = LiveEveningPhase.BeforeFirst,
            Version = 1,
            StartedAt = _timeProvider.GetUtcNow(),
            Lines = command.IsTrial ? TrialCopyOf(order) : [],
        };

    private Task<string?> OtherLiveTitleAsync(int eventId, CancellationToken ct) =>
        _dbContext
            .LiveEvenings.Where(evening =>
                !evening.IsTrial && evening.EndedAt == null && evening.CalendarEntryId != eventId
            )
            .Select(evening => evening.CalendarEntry!.Title)
            .SingleOrDefaultAsync(ct);

    private Task<Result<LiveDirectionEventDetails>> StepAsync(
        LiveStep step,
        CancellationToken ct
    ) =>
        AnsweredAsync(
            _dbContext.UnderLiveDirectionLockAsync(() => StepLockedAsync(step, ct), ct),
            ct
        );

    private async Task<Result<int>> StepLockedAsync(LiveStep step, CancellationToken ct)
    {
        var evening = await _dbContext
            .LiveEvenings.Include(evening => evening.Lines)
            .SingleOrDefaultAsync(evening => evening.Id == step.LiveEveningId, ct);
        if (evening is null)
            return Result<int>.NotFound(UnknownEveningMessage);

        if (evening.Version == step.Version)
        {
            var order = await _dbContext.OrderOfAsync(evening, ct);
            var transition = step.Transition(StateOf(evening), order);
            if (await ReopenRefusalOfAsync(evening, transition, ct) is { } liveTitle)
                return Result<int>.Conflict(LiveElsewhereOf(liveTitle));

            await ApplyAsync(evening, transition, ct);
            if (transition.Kind == LiveTransitionKind.Moved)
                await StageCallAsync(
                    evening.Id,
                    step.CallsNext ? LivePushes.CalledActOf(StateOf(evening), order) : null,
                    ct
                );
        }

        return Result<int>.Success(evening.CalendarEntryId);
    }

    private Task StageCallAsync(int liveEveningId, int? calledActId, CancellationToken ct) =>
        _livePushes.StageAsync(
            new LivePushStage
            {
                LiveEveningId = liveEveningId,
                CalledActId = calledActId,
                NumberChanges = [],
            },
            ct
        );

    private async Task<string?> ReopenRefusalOfAsync(
        LiveEvening evening,
        LiveTransition transition,
        CancellationToken ct
    ) =>
        IsReopeningRealEvening(evening, transition)
            ? await OtherLiveTitleAsync(evening.CalendarEntryId, ct)
            : null;

    [Pure]
    private static bool IsReopeningRealEvening(LiveEvening evening, LiveTransition transition) =>
        !evening.IsTrial
        && evening.EndedAt is not null
        && transition.Kind == LiveTransitionKind.Moved
        && transition.State.IsLive;

    [Pure]
    private static string LiveElsewhereOf(string liveTitle) => $"„{liveTitle}“ ist gerade live.";

    private async Task ApplyAsync(
        LiveEvening evening,
        LiveTransition transition,
        CancellationToken ct
    )
    {
        switch (transition.Kind)
        {
            case LiveTransitionKind.Unchanged:
                return;
            case LiveTransitionKind.Withdrawn:
                _dbContext.LiveEvenings.Remove(evening);
                break;
            case LiveTransitionKind.Moved:
                MoveTo(evening, transition.State);
                if (!transition.State.IsLive)
                    await UnpairMonitorsAsync(evening.Id, ct);
                break;
        }

        await _dbContext.SaveChangesAsync(ct);
    }

    private Task<int> UnpairMonitorsAsync(int liveEveningId, CancellationToken ct) =>
        _dbContext
            .LiveMonitors.Where(monitor => monitor.LiveEveningId == liveEveningId)
            .ExecuteDeleteAsync(ct);

    private void MoveTo(LiveEvening evening, LiveState state)
    {
        evening.Phase = state.Phase;
        evening.StageActId = state.StageActId;
        evening.EndedAt = state.IsLive ? null : evening.EndedAt ?? _timeProvider.GetUtcNow();
        evening.Version++;
    }

    private async Task<LiveDirectionEventDetails> DetailsOfAsync(EventRow row, CancellationToken ct)
    {
        var evening = await _dbContext
            .LiveEvenings.AsNoTracking()
            .Include(evening => evening.Lines)
            .SingleOrDefaultAsync(evening => evening.CalendarEntryId == row.EventId, ct);
        var placed = await _dbContext.PlacedOrderOfAsync(row.EventId, ct);
        var order = evening is { IsTrial: true } ? LiveEveningOrders.TrialOrderOf(evening) : placed;
        var lines = evening is null
            ? LiveEveningOrders.NothingRunOf(order)
            : LiveStateMachine.LinesOf(StateOf(evening), order);
        var reading = await _runningOrders.ReadLiveOrderAsync(row.EventId, order, ct);

        return new LiveDirectionEventDetails
        {
            EventId = row.EventId,
            Title = row.Title,
            StartsAt = row.StartsAt,
            State = StateOf(
                row,
                placed.Count > 0,
                evening is { EndedAt: null } ? evening.IsTrial : null
            ),
            Evening = evening is null ? null : LiveEveningOrders.DetailsOf(evening),
            Lines = [.. lines.Select(line => LineDetailsOf(line, reading.Acts[line.ActId]))],
            AddableActs = [.. reading.AddableActs.Select(ActDetailsOf)],
            Review = reading.Review,
            WaitingPushes = evening is null ? [] : await WaitingPushesAsync(evening.Id, ct),
            Monitors = evening is null ? [] : await MonitorsAsync(evening.Id, ct),
        };
    }

    private async Task<IReadOnlyList<LiveMonitorDetails>> MonitorsAsync(
        int liveEveningId,
        CancellationToken ct
    ) =>
        await _dbContext
            .LiveMonitors.AsNoTracking()
            .Where(monitor => monitor.LiveEveningId == liveEveningId)
            .OrderBy(monitor => monitor.PairedAt)
            .ThenBy(monitor => monitor.Id)
            .Select(monitor => new LiveMonitorDetails
            {
                MonitorId = monitor.Id,
                PairedAt = monitor.PairedAt!.Value,
            })
            .ToListAsync(ct);

    private async Task<IReadOnlyList<LiveWaitingPushDetails>> WaitingPushesAsync(
        int liveEveningId,
        CancellationToken ct
    ) =>
        await _dbContext
            .OutboxLivePushes.AsNoTracking()
            .Where(push => push.LiveEveningId == liveEveningId)
            .Where(push => push.Kind != LivePushKind.Started)
            .OrderBy(push => push.DueAt)
            .ThenBy(push => push.Id)
            .Select(push => new LiveWaitingPushDetails
            {
                Kind = push.Kind,
                ActId = push.ActId!.Value,
                ActName = push.Act!.Name,
                GroupName = push.Act.Group == null ? null : push.Act.Group.Name,
                DueAt = push.DueAt,
            })
            .ToListAsync(ct);

    private IQueryable<EventRow> EventRows() =>
        _dbContext
            .Events.AsNoTracking()
            .Select(row => new EventRow
            {
                EventId = row.CalendarEntryId,
                Title = row.CalendarEntry!.Title,
                StartsAt = row.CalendarEntry.StartsAt,
                PublishedAt = row.PublishedAt,
                CancelledAt = row.CancelledAt,
            });

    [Pure]
    private static string? StartRefusalOf(EventRow row, IReadOnlyList<int> order, bool isTrial)
    {
        if (row.CancelledAt is not null)
            return CancelledMessage;

        if (order.Count == 0)
            return NoOrderMessage;

        return isTrial || row.PublishedAt is not null ? null : TrialOnlyMessage;
    }

    [Pure]
    private static LiveDirectionEventState StateOf(EventRow row, bool hasOrder, bool? liveIsTrial)
    {
        if (row.CancelledAt is not null)
            return LiveDirectionEventState.Cancelled;

        if (liveIsTrial is { } isTrial)
            return isTrial ? LiveDirectionEventState.TrialLive : LiveDirectionEventState.Live;

        if (!hasOrder)
            return LiveDirectionEventState.NoOrder;

        return row.PublishedAt is null
            ? LiveDirectionEventState.TrialOnly
            : LiveDirectionEventState.CanGoLive;
    }

    [Pure]
    private static int ListingRankOf(LiveDirectionEventSummary summary, DateOnly today)
    {
        if (summary.State is LiveDirectionEventState.Live or LiveDirectionEventState.TrialLive)
            return 0;

        return IsComing(summary, today) ? 1 : 2;
    }

    [Pure]
    private static bool IsComing(LiveDirectionEventSummary summary, DateOnly today) =>
        ClubClock.DayOf(summary.StartsAt) >= today;

    [Pure]
    private static LiveState StateOf(LiveEvening evening) => LiveEveningOrders.StateOf(evening);

    [Pure]
    private static List<LiveEveningLine> TrialCopyOf(IReadOnlyList<int> order) =>
        [
            .. order.Select(
                (actId, position) => new LiveEveningLine { ActId = actId, Position = position }
            ),
        ];

    [Pure]
    private static LiveDirectionLineDetails LineDetailsOf(LiveLine line, ActSummary act) =>
        new()
        {
            ActId = act.ActId,
            Name = act.Name,
            ActKind = act.ActKind,
            Group = act.Group,
            Cast = act.Cast,
            State = line.State,
        };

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

    private sealed record EventRow
    {
        public required int EventId { get; init; }

        public required string Title { get; init; }

        public required DateTimeOffset StartsAt { get; init; }

        public required DateTimeOffset? PublishedAt { get; init; }

        public required DateTimeOffset? CancelledAt { get; init; }
    }

    private sealed record LiveStep(
        int LiveEveningId,
        int Version,
        Func<LiveState, IReadOnlyList<int>, LiveTransition> Transition,
        bool CallsNext
    );
}
