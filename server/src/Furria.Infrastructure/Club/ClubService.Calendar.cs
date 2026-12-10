using System.Diagnostics.Contracts;
using Furria.Application.Club;
using Furria.Core.Club;
using Furria.Infrastructure.Events;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.Club;

public sealed partial class ClubService
{
    private const int HubCalendarEntryCount = 3;

    private async Task<IReadOnlyList<ClubHubCalendarEntry>> CalendarAsync(
        DateTimeOffset now,
        CancellationToken ct
    )
    {
        var openEndedCutoff = now.AddHours(-CalendarDefaults.OpenEndedHours);

        var rows = await _dbContext
            .CalendarEntries.AsNoTracking()
            .Where(entry => entry.OwnerGroupId == null)
            .Where(PublishedEvents.IsListedEntry)
            .Where(entry =>
                entry.EndsAt == null ? entry.StartsAt > openEndedCutoff : entry.EndsAt > now
            )
            .OrderByDescending(entry => entry.StartsAt <= now)
            .ThenBy(entry => entry.StartsAt)
            .ThenBy(entry => entry.Id)
            .Take(HubCalendarEntryCount)
            .Select(entry => new CalendarRow(
                entry.Id,
                entry.Title,
                entry.StartsAt,
                entry.EndsAt,
                entry.Kind,
                entry.Venue!.Name,
                entry.StartsAt <= now,
                entry.Event != null && entry.Event.IsDressRehearsal
            ))
            .ToListAsync(ct);

        return [.. rows.Select(ToHubCalendarEntry)];
    }

    [Pure]
    private static ClubHubCalendarEntry ToHubCalendarEntry(CalendarRow row) =>
        new()
        {
            CalendarEntryId = row.CalendarEntryId,
            Title = row.Title,
            StartsAt = row.StartsAt,
            EndsAt = row.EndsAt,
            Kind = row.Kind,
            VenueName = row.VenueName,
            IsRunning = row.IsRunning,
            IsDressRehearsal = row.IsDressRehearsal,
        };

    private sealed record CalendarRow(
        int CalendarEntryId,
        string Title,
        DateTimeOffset StartsAt,
        DateTimeOffset? EndsAt,
        CalendarEntryKind Kind,
        string? VenueName,
        bool IsRunning,
        bool IsDressRehearsal
    );
}
