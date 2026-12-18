using Furria.Core.Club;
using Furria.Core.Push;
using Furria.Infrastructure.Identity;
using Furria.Infrastructure.Persistence;
using Furria.Infrastructure.Push;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.Club;

internal static class CalendarReminderRecords
{
    internal static IQueryable<Account> PushableAccounts(
        this AppDbContext dbContext,
        PushTopic topic
    ) => dbContext.PushableLogins(topic).Where(account => account.PersonId != null);

    internal static IQueryable<Account> PushableLogins(
        this AppDbContext dbContext,
        PushTopic topic
    ) =>
        dbContext
            .Users.AsNoTracking()
            .Where(account => !account.IsDisabled)
            .Where(account =>
                dbContext.PushSubscriptions.Any(device => device.AccountId == account.Id)
            )
            .ListeningTo(dbContext, topic);

    internal static async Task<IReadOnlySet<int>> ReachablePersonIdsAsync(
        this AppDbContext dbContext,
        IReadOnlySet<int> personIds,
        int? exceptPersonId,
        CancellationToken ct
    )
    {
        var reachable = await dbContext
            .PushableAccounts(PushTopic.Reminders)
            .Where(account => personIds.Contains(account.PersonId!.Value))
            .Where(account => account.PersonId != exceptPersonId)
            .Select(account => account.PersonId!.Value)
            .Distinct()
            .ToListAsync(ct);

        return reachable.ToHashSet();
    }

    internal static async Task<IReadOnlySet<int>> ReminderAnsweredIdsAsync(
        this AppDbContext dbContext,
        CalendarEntryAddOnKind kind,
        int addOnId,
        CancellationToken ct
    )
    {
        var answered = kind switch
        {
            CalendarEntryAddOnKind.Attendance => dbContext
                .AttendanceResponses.Where(response => response.CalendarEntryId == addOnId)
                .Select(response => response.PersonId),
            CalendarEntryAddOnKind.Poll => dbContext
                .PollVotes.Where(vote => vote.PollId == addOnId)
                .Select(vote => vote.PersonId),
            _ => dbContext
                .SignUpLines.Where(line => line.SignUpListId == addOnId)
                .Select(line => line.PersonId),
        };

        return (await answered.Distinct().ToListAsync(ct)).ToHashSet();
    }

    internal static async Task<IReadOnlySet<int>?> OpenReminderAnsweredIdsAsync(
        this AppDbContext dbContext,
        CalendarEntryAddOnKind kind,
        int addOnId,
        CancellationToken ct
    )
    {
        var isOpen = kind switch
        {
            CalendarEntryAddOnKind.Attendance => await dbContext.CalendarEntries.AnyAsync(
                entry => entry.Id == addOnId && entry.AsksForResponse,
                ct
            ),
            CalendarEntryAddOnKind.Poll => await dbContext.Polls.AnyAsync(
                poll => poll.Id == addOnId && poll.ClosedAt == null,
                ct
            ),
            _ => await dbContext.SignUpLists.AnyAsync(
                list => list.Id == addOnId && list.ClosedAt == null,
                ct
            ),
        };

        return isOpen ? await dbContext.ReminderAnsweredIdsAsync(kind, addOnId, ct) : null;
    }
}
