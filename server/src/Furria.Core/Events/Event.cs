using Furria.Core.Club;
using Furria.Core.Media;

namespace Furria.Core.Events;

public sealed class Event : ITimestamped
{
    public int CalendarEntryId { get; set; }

    public TimeOnly? DoorsOpenAt { get; set; }

    public string Teaser { get; set; } = "";

    public string? AgeHint { get; set; }

    public int? PriceCents { get; set; }

    public DateTimeOffset? PresaleStartsAt { get; set; }

    public TicketAvailability TicketAvailability { get; set; }

    public DateTimeOffset? CancelledAt { get; set; }

    public DateTimeOffset? PublishedAt { get; set; }

    public int? PictureId { get; set; }

    public bool WithoutTablePlan { get; set; }

    public bool IsDressRehearsal { get; init; }

    public bool IsAnnounced { get; init; }

    public DateTimeOffset CreatedAt { get; set; }

    public DateTimeOffset UpdatedAt { get; set; }

    public CalendarEntry? CalendarEntry { get; set; }

    public MediaItem? Picture { get; set; }

    public ICollection<EventPresalePlace> PresalePlaces { get; set; } = [];
}
