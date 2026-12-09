using System.Diagnostics.Contracts;
using Furria.Core.Club;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.Club;

public sealed partial class CalendarService
{
    private Task EnqueueNotifyingPushAsync(
        CalendarEntry entry,
        int? actorPersonId,
        CancellationToken ct
    ) => _pushOutbox.EnqueueForEveryoneAsync(NotifyingReasonOf(entry), entry, actorPersonId, ct);

    [Pure]
    private static CalendarPushReason NotifyingReasonOf(CalendarEntry entry) =>
        entry.AsksForResponse || entry.Polls.Count > 0 || entry.SignUpLists.Count > 0
            ? CalendarPushReason.AsksForResponse
            : CalendarPushReason.Announced;

    private async Task<PushBaseline> PushBaselineOfAsync(
        CalendarEntry entry,
        CalendarEntrySlot slotAfter,
        CancellationToken ct
    )
    {
        var moves = CalendarPushRules.Moves(CalendarEntrySlot.Of(entry), slotAfter);

        return new(
            moves,
            entry.Audience,
            ChosenOf(entry),
            moves ? await AnsweredYesOrMaybeAsync(entry.Id, ct) : []
        );
    }

    private async Task EnqueueUpdatePushesAsync(
        CalendarEntry entry,
        PushBaseline before,
        int? actorPersonId,
        CancellationToken ct
    )
    {
        var newlyChosen = CalendarPushRules.NewlyChosen(
            before.Audience,
            before.Chosen,
            entry.Audience,
            ChosenOf(entry)
        );
        IReadOnlyList<int> moved = [.. before.AnsweredYesOrMaybe.Except(newlyChosen)];
        if (newlyChosen.Count == 0 && moved.Count == 0)
            return;

        var venueName = await _pushOutbox.VenueNameAsync(entry.VenueId, ct);
        _pushOutbox.Enqueue(
            CalendarPushReason.Chosen,
            entry,
            newlyChosen,
            actorPersonId,
            venueName
        );
        if (before.Moves)
            _pushOutbox.Enqueue(CalendarPushReason.Moved, entry, moved, actorPersonId, venueName);
    }

    private async Task EnqueueDeletePushAsync(
        CalendarEntry entry,
        int? actorPersonId,
        CancellationToken ct
    )
    {
        var answered = await AnsweredYesOrMaybeAsync(entry.Id, ct);
        if (answered.Count == 0)
            return;

        _pushOutbox.Enqueue(
            CalendarPushReason.Deleted,
            entry,
            answered,
            actorPersonId,
            await _pushOutbox.VenueNameAsync(entry.VenueId, ct)
        );
    }

    private Task<List<int>> AnsweredYesOrMaybeAsync(int calendarEntryId, CancellationToken ct) =>
        _dbContext
            .AttendanceResponses.AsNoTracking()
            .Where(response => response.CalendarEntryId == calendarEntryId)
            .Where(response =>
                response.Answer == AttendanceAnswer.Yes || response.Answer == AttendanceAnswer.Maybe
            )
            .OrderBy(response => response.PersonId)
            .Select(response => response.PersonId)
            .ToListAsync(ct);

    [Pure]
    private static IReadOnlyList<int> ChosenOf(CalendarEntry entry) =>
        [.. entry.AudiencePeople.Select(link => link.PersonId)];

    private sealed record PushBaseline(
        bool Moves,
        CalendarEntryAudience Audience,
        IReadOnlyList<int> Chosen,
        IReadOnlyList<int> AnsweredYesOrMaybe
    );
}
