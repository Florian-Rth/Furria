using System.Diagnostics.Contracts;
using Furria.Application.Authorization;
using Furria.Application.LiveDirection;
using Furria.Application.Results;
using Furria.Application.RunningOrders;
using Furria.Core.LiveDirection;
using Furria.Infrastructure.Authorization;
using Furria.Infrastructure.Club;
using Furria.Infrastructure.Persistence;
using Furria.Infrastructure.RunningOrders;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.LiveDirection;

public sealed class LiveFollowService
{
    private const string UnknownEventMessage = "Diese Veranstaltung gibt es nicht.";

    private readonly AppDbContext _dbContext;
    private readonly CalendarService _calendar;
    private readonly PermissionAuthorizer _authorizer;
    private readonly RunningOrderService _runningOrders;
    private readonly LiveEveningService _liveEvenings;

    public LiveFollowService(
        AppDbContext dbContext,
        CalendarService calendar,
        PermissionAuthorizer authorizer,
        RunningOrderService runningOrders,
        LiveEveningService liveEvenings
    )
    {
        _dbContext = dbContext;
        _calendar = calendar;
        _authorizer = authorizer;
        _runningOrders = runningOrders;
        _liveEvenings = liveEvenings;
    }

    public async Task<Result<MemberLiveEveningDetails>> GetEveningAsync(
        int accountId,
        int eventId,
        CancellationToken ct
    )
    {
        var directs = await DirectsAsync(accountId, ct);
        if (!directs && !await _calendar.SeesEntryAsync(accountId, eventId, ct))
            return Result<MemberLiveEveningDetails>.NotFound(UnknownEventMessage);

        var row = await _dbContext
            .Events.AsNoTracking()
            .Where(row => row.CalendarEntryId == eventId)
            .Select(row => new { row.CalendarEntry!.Title, row.CalendarEntry.StartsAt })
            .SingleOrDefaultAsync(ct);
        if (row is null)
            return Result<MemberLiveEveningDetails>.NotFound(UnknownEventMessage);

        var evening = await FollowedEveningAsync(eventId, directs, ct);
        var order = await OrderOfAsync(evening, eventId, ct);
        var acts = await _runningOrders.EveningLinesOfAsync(
            new EveningLinesQuery
            {
                EventId = eventId,
                Order = order,
                ViewerPersonId = await _authorizer.ActivePersonIdAsync(accountId, ct),
            },
            ct
        );

        return Result<MemberLiveEveningDetails>.Success(
            new MemberLiveEveningDetails
            {
                EventId = eventId,
                Title = row.Title,
                StartsAt = row.StartsAt,
                Evening = evening is null ? null : LiveEveningOrders.DetailsOf(evening),
                Lines = [.. LinesOf(evening, order).Zip(acts, MemberLineOf)],
            }
        );
    }

    public async Task<CurrentLiveDetails> GetCurrentAsync(int accountId, CancellationToken ct)
    {
        var directs = await DirectsAsync(accountId, ct);
        var evening = await CurrentEveningAsync(accountId, directs, ct);
        if (evening is not null)
            return new CurrentLiveDetails
            {
                Live = await CurrentDetailsOfAsync(accountId, evening, ct),
                NextToRun = null,
            };

        return directs
            ? new CurrentLiveDetails
            {
                Live = null,
                NextToRun = await _liveEvenings.NextToRunAsync(ct),
            }
            : CurrentLiveDetails.Nothing;
    }

    private Task<bool> DirectsAsync(int accountId, CancellationToken ct) =>
        _authorizer.IsGrantedAsync(accountId, FurriaPermissions.EventsLiveDirection, ct);

    private async Task<LiveEvening?> FollowedEveningAsync(
        int eventId,
        bool directs,
        CancellationToken ct
    ) =>
        await _dbContext
            .LiveEvenings.AsNoTracking()
            .Include(evening => evening.Lines)
            .SingleOrDefaultAsync(
                evening => evening.CalendarEntryId == eventId && (directs || !evening.IsTrial),
                ct
            );

    private async Task<LiveEvening?> CurrentEveningAsync(
        int accountId,
        bool directs,
        CancellationToken ct
    )
    {
        var running = await _dbContext
            .LiveEvenings.AsNoTracking()
            .Include(evening => evening.Lines)
            .Where(evening => evening.EndedAt == null && (directs || !evening.IsTrial))
            .OrderBy(evening => evening.IsTrial)
            .ThenByDescending(evening => evening.StartedAt)
            .FirstOrDefaultAsync(ct);
        if (running is null || directs)
            return running;

        return await _calendar.SeesEntryAsync(accountId, running.CalendarEntryId, ct)
            ? running
            : null;
    }

    private async Task<CurrentLiveEveningDetails> CurrentDetailsOfAsync(
        int accountId,
        LiveEvening evening,
        CancellationToken ct
    )
    {
        var order = await OrderOfAsync(evening, evening.CalendarEntryId, ct);
        var acts = await _runningOrders.EveningLinesOfAsync(
            new EveningLinesQuery
            {
                EventId = evening.CalendarEntryId,
                Order = order,
                ViewerPersonId = await _authorizer.ActivePersonIdAsync(accountId, ct),
            },
            ct
        );
        var lines = LinesOf(evening, order).Zip(acts, MemberLineOf).ToList();
        var title = await _dbContext
            .CalendarEntries.Where(entry => entry.Id == evening.CalendarEntryId)
            .Select(entry => entry.Title)
            .SingleAsync(ct);

        return new CurrentLiveEveningDetails
        {
            EventId = evening.CalendarEntryId,
            Title = title,
            IsTrial = evening.IsTrial,
            Phase = evening.Phase,
            OnStage = ActIn(lines, LiveLineState.OnStage),
            Next = ActIn(lines, LiveLineState.Next),
        };
    }

    private async Task<IReadOnlyList<int>> OrderOfAsync(
        LiveEvening? evening,
        int eventId,
        CancellationToken ct
    ) =>
        evening is null
            ? await _dbContext.PlacedOrderOfAsync(eventId, ct)
            : await _dbContext.OrderOfAsync(evening, ct);

    [Pure]
    private static IReadOnlyList<LiveLine> LinesOf(
        LiveEvening? evening,
        IReadOnlyList<int> order
    ) =>
        evening is null
            ? LiveEveningOrders.NothingRunOf(order)
            : LiveStateMachine.LinesOf(LiveEveningOrders.StateOf(evening), order);

    [Pure]
    private static CurrentLiveActDetails? ActIn(
        IReadOnlyList<MemberLiveLineDetails> lines,
        LiveLineState state
    ) =>
        lines.FirstOrDefault(line => line.State == state) is { } line
            ? new CurrentLiveActDetails
            {
                ActId = line.ActId,
                Name = line.Name,
                IsOwn = line.IsOwn,
            }
            : null;

    [Pure]
    private static MemberLiveLineDetails MemberLineOf(
        LiveLine line,
        EveningRunningOrderLineDetails act
    ) =>
        new()
        {
            ActId = act.ActId,
            Name = act.Name,
            ActKind = act.ActKind,
            Group = act.Group,
            Position = act.Position,
            IsOwn = act.IsOwn,
            State = line.State,
        };
}
