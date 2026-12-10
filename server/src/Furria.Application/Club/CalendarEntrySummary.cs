using Furria.Core.Club;
using Furria.Core.Groups;

namespace Furria.Application.Club;

public sealed record CalendarEntrySummary
{
    public required int CalendarEntryId { get; init; }

    public required string Title { get; init; }

    public required DateTimeOffset StartsAt { get; init; }

    public required DateTimeOffset? EndsAt { get; init; }

    public required CalendarEntryKind Kind { get; init; }

    public required int? VenueId { get; init; }

    public required string? VenueName { get; init; }

    public required int? OwnerGroupId { get; init; }

    public required string? OwnerGroupName { get; init; }

    public required GroupTone? OwnerGroupTone { get; init; }

    public required IReadOnlyList<ParticipatingGroup> ParticipatingGroups { get; init; }

    public required CalendarEntryAudience Audience { get; init; }

    public required IReadOnlyList<AudienceGroup> AudienceGroups { get; init; }

    public required IReadOnlyList<AudiencePerson> AudiencePeople { get; init; }

    public required bool AsksForResponse { get; init; }

    public required IReadOnlyList<CalendarEntryAddOnDetails> AddOns { get; init; }

    public required IReadOnlyList<CalendarOpenFunction> OpenFunctions { get; init; }

    public required CalendarAttendanceDetails? Attendance { get; init; }

    public required string? Description { get; init; }

    public required AttendanceAnswer? ViewerAnswer { get; init; }

    public required bool MayAnswer { get; init; }

    public required bool IsRunning { get; init; }

    public required bool IsDressRehearsal { get; init; }

    public required CalendarEventFacts? Event { get; init; }
}
