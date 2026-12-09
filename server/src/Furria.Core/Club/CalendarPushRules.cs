using System.Diagnostics.Contracts;
using Furria.Core.Push;

namespace Furria.Core.Club;

public static class CalendarPushRules
{
    private static readonly TimeSpan ShortestTimeToLive = TimeSpan.FromHours(1);
    private static readonly TimeSpan LongestTimeToLive = TimeSpan.FromDays(28);

    [Pure]
    public static IReadOnlyList<int> NewlyChosen(
        CalendarEntryAudience audienceBefore,
        IReadOnlyCollection<int> chosenBefore,
        CalendarEntryAudience audienceAfter,
        IReadOnlyCollection<int> chosenAfter
    ) =>
        audienceAfter != CalendarEntryAudience.People ? []
        : audienceBefore != CalendarEntryAudience.People ? [.. chosenAfter.Distinct()]
        : [.. chosenAfter.Except(chosenBefore)];

    [Pure]
    public static bool Moves(CalendarEntrySlot before, CalendarEntrySlot after) => before != after;

    [Pure]
    public static bool IsDue(
        CalendarPushReason reason,
        DateTimeOffset startsAt,
        DateTimeOffset? endsAt,
        DateTimeOffset now
    ) =>
        reason == CalendarPushReason.AsksForResponse
            ? startsAt > now
            : AddOnClosing.EntryEndOf(startsAt, endsAt) > now;

    [Pure]
    public static PushTopic TopicOf(CalendarPushReason reason) =>
        reason switch
        {
            CalendarPushReason.Moved
            or CalendarPushReason.MovedForEveryone
            or CalendarPushReason.Deleted => PushTopic.Changes,
            CalendarPushReason.Reminder => PushTopic.Reminders,
            _ => PushTopic.Invitations,
        };

    [Pure]
    public static bool IsReminderDue(DateTimeOffset closesAt, DateTimeOffset now) => closesAt > now;

    [Pure]
    public static bool ReachesEveryoneConcerned(CalendarPushReason reason) =>
        reason
            is CalendarPushReason.AsksForResponse
                or CalendarPushReason.Reminder
                or CalendarPushReason.Announced
                or CalendarPushReason.MovedForEveryone;

    [Pure]
    public static bool MayConcern(
        CalendarPushReason reason,
        CalendarEntryFacts entry,
        CalendarTies ties
    ) =>
        reason switch
        {
            CalendarPushReason.Announced
            or CalendarPushReason.AsksForResponse
            or CalendarPushReason.MovedForEveryone => ties.IsNotifiedOf(entry),
            CalendarPushReason.Reminder => ties.Concerns(entry),
            _ => true,
        };

    [Pure]
    public static TimeSpan TimeToLive(DateTimeOffset startsAt, DateTimeOffset now) =>
        TimeSpan.FromTicks(
            Math.Clamp((startsAt - now).Ticks, ShortestTimeToLive.Ticks, LongestTimeToLive.Ticks)
        );
}
