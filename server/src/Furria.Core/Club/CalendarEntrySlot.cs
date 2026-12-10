using System.Diagnostics.Contracts;

namespace Furria.Core.Club;

public sealed record CalendarEntrySlot(
    DateTimeOffset StartsAt,
    DateTimeOffset? EndsAt,
    int? VenueId
)
{
    [Pure]
    public static CalendarEntrySlot Of(CalendarEntry entry) =>
        new(entry.StartsAt, entry.EndsAt, entry.VenueId);
}
