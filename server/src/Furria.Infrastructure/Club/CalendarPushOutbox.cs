using System.Diagnostics.Contracts;
using Furria.Core.Club;
using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.Club;

public sealed class CalendarPushOutbox
{
    private readonly AppDbContext _dbContext;

    public CalendarPushOutbox(AppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    [Pure]
    public static OutboxCalendarPush PushOf(
        CalendarPushReason reason,
        CalendarEntry entry,
        IReadOnlyList<int> personIds,
        int? actorPersonId,
        string? venueName
    ) =>
        new()
        {
            Reason = reason,
            CalendarEntryId = entry.Id,
            ActorPersonId = actorPersonId,
            PersonIds = [.. personIds],
            Title = entry.Title,
            StartsAt = entry.StartsAt,
            EndsAt = entry.EndsAt,
            VenueName = venueName,
            Kind = entry.Kind,
            AsksForResponse = entry.AsksForResponse,
            OwnerGroupId = entry.OwnerGroupId,
            ParticipatingGroupIds = [.. entry.ParticipatingGroups.Select(link => link.GroupId)],
            Audience = entry.Audience,
            AudienceGroupIds = [.. entry.AudienceGroups.Select(link => link.GroupId)],
            AudiencePersonIds = [.. entry.AudiencePeople.Select(link => link.PersonId)],
        };

    public async Task EnqueueForEveryoneAsync(
        CalendarPushReason reason,
        CalendarEntry entry,
        int? actorPersonId,
        CancellationToken ct
    )
    {
        if (!CalendarPushRules.ReachesEveryoneConcerned(reason))
            throw new ArgumentOutOfRangeException(nameof(reason), reason, null);

        Enqueue(reason, entry, [], actorPersonId, await VenueNameAsync(entry.VenueId, ct));
    }

    public void Enqueue(
        CalendarPushReason reason,
        CalendarEntry entry,
        IReadOnlyList<int> personIds,
        int? actorPersonId,
        string? venueName
    )
    {
        if (!CalendarPushRules.ReachesEveryoneConcerned(reason) && personIds.Count == 0)
            return;

        _dbContext.OutboxCalendarPushes.Add(
            PushOf(reason, entry, personIds, actorPersonId, venueName)
        );
    }

    public async Task<string?> VenueNameAsync(int? venueId, CancellationToken ct) =>
        venueId is { } id
            ? await _dbContext
                .Venues.AsNoTracking()
                .Where(venue => venue.Id == id)
                .Select(venue => venue.Name)
                .SingleOrDefaultAsync(ct)
            : null;
}
