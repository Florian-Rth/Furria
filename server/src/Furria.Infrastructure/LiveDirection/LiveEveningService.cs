using System.Diagnostics.Contracts;
using Furria.Application.LiveDirection;
using Furria.Application.Results;
using Furria.Application.RunningOrders;
using Furria.Core.Club;
using Furria.Core.LiveDirection;
using Furria.Infrastructure.Persistence;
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

    private readonly AppDbContext _dbContext;
    private readonly ActCatalogue _catalogue;
    private readonly TimeProvider _timeProvider;

    public LiveEveningService(
        AppDbContext dbContext,
        ActCatalogue catalogue,
        TimeProvider timeProvider
    )
    {
        _dbContext = dbContext;
        _catalogue = catalogue;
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

    public async Task<LiveDirectionEventDetails?> GetEventAsync(int eventId, CancellationToken ct)
    {
        var row = await EventRows().SingleOrDefaultAsync(row => row.EventId == eventId, ct);

        return row is null ? null : await DetailsOfAsync(row, ct);
    }

    public Task<Result<LiveDirectionEventDetails>> StartAsync(
        StartLiveEveningCommand command,
        CancellationToken ct
    ) => _dbContext.UnderLiveDirectionLockAsync(() => StartLockedAsync(command, ct), ct);

    public Task<Result<LiveDirectionEventDetails>> NextAsync(
        int liveEveningId,
        int version,
        CancellationToken ct
    ) => StepAsync(liveEveningId, version, LiveStateMachine.Next, ct);

    public Task<Result<LiveDirectionEventDetails>> BackAsync(
        int liveEveningId,
        int version,
        CancellationToken ct
    ) => StepAsync(liveEveningId, version, LiveStateMachine.Back, ct);

    public Task<Result<LiveDirectionEventDetails>> EndAsync(
        int liveEveningId,
        int version,
        CancellationToken ct
    ) => StepAsync(liveEveningId, version, (state, _) => LiveStateMachine.End(state), ct);

    private async Task<Result<LiveDirectionEventDetails>> StartLockedAsync(
        StartLiveEveningCommand command,
        CancellationToken ct
    )
    {
        var row = await EventRows().SingleOrDefaultAsync(row => row.EventId == command.EventId, ct);
        if (row is null)
            return Result<LiveDirectionEventDetails>.NotFound(UnknownEventMessage);

        var order = await PlacedOrderOfAsync(command.EventId, ct);
        if (StartRefusalOf(row, order, command.IsTrial) is { } refusal)
            return Result<LiveDirectionEventDetails>.Validation(refusal);

        var existing = await _dbContext.LiveEvenings.SingleOrDefaultAsync(
            evening => evening.CalendarEntryId == command.EventId,
            ct
        );
        if (existing is { EndedAt: null } && existing.IsTrial == command.IsTrial)
            return Result<LiveDirectionEventDetails>.Success(await DetailsOfAsync(row, ct));

        if (existing is { EndedAt: null, IsTrial: false })
            return Result<LiveDirectionEventDetails>.Conflict(AlreadyLiveMessage);

        if (!command.IsTrial && await OtherLiveTitleAsync(command.EventId, ct) is { } liveTitle)
            return Result<LiveDirectionEventDetails>.Conflict(LiveElsewhereOf(liveTitle));

        await ReplaceAsync(existing, Started(command, order), ct);

        return Result<LiveDirectionEventDetails>.Success(await DetailsOfAsync(row, ct));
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
        int liveEveningId,
        int version,
        Func<LiveState, IReadOnlyList<int>, LiveTransition> step,
        CancellationToken ct
    ) =>
        _dbContext.UnderLiveDirectionLockAsync(
            async () =>
            {
                var evening = await _dbContext
                    .LiveEvenings.Include(evening => evening.Lines)
                    .SingleOrDefaultAsync(evening => evening.Id == liveEveningId, ct);
                if (evening is null)
                    return Result<LiveDirectionEventDetails>.NotFound(UnknownEveningMessage);

                if (evening.Version == version)
                {
                    var transition = step(StateOf(evening), await OrderOfAsync(evening, ct));
                    if (await ReopenRefusalOfAsync(evening, transition, ct) is { } liveTitle)
                        return Result<LiveDirectionEventDetails>.Conflict(
                            LiveElsewhereOf(liveTitle)
                        );

                    await ApplyAsync(evening, transition, ct);
                }

                var row = await EventRows()
                    .SingleAsync(row => row.EventId == evening.CalendarEntryId, ct);

                return Result<LiveDirectionEventDetails>.Success(await DetailsOfAsync(row, ct));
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
                break;
        }

        await _dbContext.SaveChangesAsync(ct);
    }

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
        var placed = await PlacedOrderOfAsync(row.EventId, ct);
        var order = evening is { IsTrial: true } ? TrialOrderOf(evening) : placed;
        var lines = evening is null
            ? [.. order.Select(actId => new LiveLine(actId, LiveLineState.Coming))]
            : LiveStateMachine.LinesOf(StateOf(evening), order);
        var acts = await ActsByIdAsync(order, ClubClock.DayOf(row.StartsAt), ct);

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
            Evening = evening is null ? null : EveningDetailsOf(evening),
            Lines = [.. lines.Select(line => LineDetailsOf(line, acts[line.ActId]))],
        };
    }

    private async Task<IReadOnlyDictionary<int, ActSummary>> ActsByIdAsync(
        IReadOnlyList<int> actIds,
        DateOnly eveningDay,
        CancellationToken ct
    )
    {
        var acts = await _catalogue.ActsOnAsync(act => actIds.Contains(act.Id), eveningDay, ct);

        return acts.ToDictionary(act => act.ActId);
    }

    private async Task<IReadOnlyList<int>> OrderOfAsync(
        LiveEvening evening,
        CancellationToken ct
    ) =>
        evening.IsTrial
            ? TrialOrderOf(evening)
            : await PlacedOrderOfAsync(evening.CalendarEntryId, ct);

    private async Task<IReadOnlyList<int>> PlacedOrderOfAsync(int eventId, CancellationToken ct) =>
        await _dbContext
            .Appearances.AsNoTracking()
            .Where(appearance =>
                appearance.CalendarEntryId == eventId && appearance.Position != null
            )
            .OrderBy(appearance => appearance.Position)
            .ThenBy(appearance => appearance.Id)
            .Select(appearance => appearance.ActId)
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
    private static LiveState StateOf(LiveEvening evening) => new(evening.Phase, evening.StageActId);

    [Pure]
    private static IReadOnlyList<int> TrialOrderOf(LiveEvening evening) =>
        [.. evening.Lines.OrderBy(line => line.Position).Select(line => line.ActId)];

    [Pure]
    private static List<LiveEveningLine> TrialCopyOf(IReadOnlyList<int> order) =>
        [
            .. order.Select(
                (actId, position) => new LiveEveningLine { ActId = actId, Position = position }
            ),
        ];

    [Pure]
    private static LiveEveningDetails EveningDetailsOf(LiveEvening evening) =>
        new()
        {
            LiveEveningId = evening.Id,
            IsTrial = evening.IsTrial,
            Phase = evening.Phase,
            Version = evening.Version,
            StartedAt = evening.StartedAt,
            EndedAt = evening.EndedAt,
        };

    [Pure]
    private static LiveDirectionLineDetails LineDetailsOf(LiveLine line, ActSummary act) =>
        new()
        {
            ActId = act.ActId,
            Name = act.Name,
            ActKind = act.ActKind,
            Group = act.Group,
            State = line.State,
        };

    private sealed record EventRow
    {
        public required int EventId { get; init; }

        public required string Title { get; init; }

        public required DateTimeOffset StartsAt { get; init; }

        public required DateTimeOffset? PublishedAt { get; init; }

        public required DateTimeOffset? CancelledAt { get; init; }
    }
}
