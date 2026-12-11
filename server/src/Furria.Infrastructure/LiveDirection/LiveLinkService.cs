using System.Diagnostics.Contracts;
using System.Linq.Expressions;
using Furria.Application.LiveDirection;
using Furria.Core.Club;
using Furria.Core.LiveDirection;
using Furria.Core.Website;
using Furria.Infrastructure.Persistence;
using Furria.Infrastructure.Public;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.LiveDirection;

public sealed class LiveLinkService
{
    private readonly AppDbContext _dbContext;
    private readonly PublicFace _publicFace;
    private readonly TimeProvider _timeProvider;

    public LiveLinkService(AppDbContext dbContext, PublicFace publicFace, TimeProvider timeProvider)
    {
        _dbContext = dbContext;
        _publicFace = publicFace;
        _timeProvider = timeProvider;
    }

    public async Task<LiveLinkDetails> ResolveAsync(CancellationToken ct)
    {
        if (await LinkedEveningAsync(ct) is { } evening)
            return new LiveLinkDetails
            {
                Target = LiveLinkTarget.Evening,
                EventPath = WebsiteAddress.EventPathOf(evening.EventId, evening.Title),
            };

        var next = await _publicFace
            .Events.Where(row => row.CancelledAt == null)
            .OrderBy(row => row.CalendarEntry!.StartsAt)
            .ThenBy(row => row.CalendarEntryId)
            .Select(row => new { row.CalendarEntryId, row.CalendarEntry!.Title })
            .FirstOrDefaultAsync(ct);

        return next is null
            ? LiveLinkDetails.EventsList
            : new LiveLinkDetails
            {
                Target = LiveLinkTarget.EventPage,
                EventPath = WebsiteAddress.EventPathOf(next.CalendarEntryId, next.Title),
            };
    }

    public async Task<PublicLiveEveningDetails?> ReadEveningAsync(CancellationToken ct)
    {
        if (await LinkedEveningAsync(ct) is not { } evening)
            return null;

        var run = evening.Run;

        return await _dbContext.PublicEveningOfAsync(
            new PublicEveningHead(
                evening.EventId,
                evening.Title,
                evening.StartsAt,
                run is null ? null : new LiveState(run.Phase, run.StageActId),
                run?.Version,
                run?.TrialEveningId is not null
            ),
            run?.TrialEveningId is { } trialEveningId
                ? await _dbContext.TrialOrderOfAsync(trialEveningId, ct)
                : await _dbContext.PlacedOrderOfAsync(evening.EventId, ct),
            ct
        );
    }

    private async Task<LinkedEvening?> LinkedEveningAsync(CancellationToken ct) =>
        await LiveEveningAsync(ct)
        ?? await TrialEveningAsync(ct)
        ?? TodaysEveningOf(await TodaysEveningsAsync(ct), _timeProvider.GetUtcNow());

    private async Task<LinkedEvening?> LiveEveningAsync(CancellationToken ct) =>
        await RunningEvenings()
            .Where(evening => !evening.IsTrial)
            .Select(LinkedEveningOf)
            .SingleOrDefaultAsync(ct);

    private async Task<LinkedEvening?> TrialEveningAsync(CancellationToken ct) =>
        await RunningEvenings()
            .Where(evening => evening.IsTrial)
            .OrderByDescending(evening => evening.StartedAt)
            .ThenByDescending(evening => evening.Id)
            .Select(LinkedEveningOf)
            .FirstOrDefaultAsync(ct);

    private IQueryable<LiveEvening> RunningEvenings()
    {
        var shown = _publicFace.LiveLinkEvents;

        return _dbContext
            .LiveEvenings.AsNoTracking()
            .Where(evening => evening.EndedAt == null)
            .Where(evening => shown.Any(row => row.CalendarEntryId == evening.CalendarEntryId));
    }

    private async Task<IReadOnlyList<LinkedEvening>> TodaysEveningsAsync(CancellationToken ct)
    {
        var today = ClubClock.Today(_timeProvider);
        var from = ClubClock.StartOfDay(today);
        var until = ClubClock.StartOfDay(today.AddDays(1));

        return await _publicFace
            .LiveLinkEvents.Where(row =>
                row.CancelledAt == null
                && row.CalendarEntry!.StartsAt >= from
                && row.CalendarEntry.StartsAt < until
                && _dbContext.Appearances.Any(appearance =>
                    appearance.CalendarEntryId == row.CalendarEntryId && appearance.Position != null
                )
            )
            .Select(row => new LinkedEvening(
                row.CalendarEntryId,
                row.CalendarEntry!.Title,
                row.CalendarEntry.StartsAt,
                row.CalendarEntry.EndsAt,
                _dbContext
                    .LiveEvenings.Where(evening =>
                        evening.CalendarEntryId == row.CalendarEntryId && !evening.IsTrial
                    )
                    .Select(evening => new LinkedRun(
                        evening.Phase,
                        evening.StageActId,
                        evening.Version,
                        evening.EndedAt,
                        null
                    ))
                    .FirstOrDefault()
            ))
            .ToListAsync(ct);
    }

    private static readonly Expression<Func<LiveEvening, LinkedEvening>> LinkedEveningOf =
        evening => new LinkedEvening(
            evening.CalendarEntryId,
            evening.CalendarEntry!.Title,
            evening.CalendarEntry.StartsAt,
            evening.CalendarEntry.EndsAt,
            new LinkedRun(
                evening.Phase,
                evening.StageActId,
                evening.Version,
                null,
                evening.IsTrial ? evening.Id : null
            )
        );

    [Pure]
    private static LinkedEvening? TodaysEveningOf(
        IReadOnlyList<LinkedEvening> evenings,
        DateTimeOffset now
    ) =>
        evenings
            .Where(evening => evening.Run is null && !IsOver(evening, now))
            .OrderBy(evening => evening.StartsAt)
            .ThenBy(evening => evening.EventId)
            .FirstOrDefault()
        ?? evenings
            .Where(evening => evening.Run is not null)
            .OrderByDescending(evening => evening.Run!.EndedAt)
            .ThenByDescending(evening => evening.EventId)
            .FirstOrDefault()
        ?? evenings
            .OrderByDescending(evening => evening.StartsAt)
            .ThenByDescending(evening => evening.EventId)
            .FirstOrDefault();

    [Pure]
    private static bool IsOver(LinkedEvening evening, DateTimeOffset now) =>
        (evening.EndsAt ?? evening.StartsAt.AddHours(CalendarDefaults.OpenEndedHours)) <= now;

    private sealed record LinkedEvening(
        int EventId,
        string Title,
        DateTimeOffset StartsAt,
        DateTimeOffset? EndsAt,
        LinkedRun? Run
    );

    private sealed record LinkedRun(
        LiveEveningPhase Phase,
        int? StageActId,
        int Version,
        DateTimeOffset? EndedAt,
        int? TrialEveningId
    );
}
