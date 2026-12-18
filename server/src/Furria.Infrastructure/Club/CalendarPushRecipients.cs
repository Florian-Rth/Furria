using Furria.Application.Authorization;
using Furria.Core.Club;
using Furria.Core.Push;
using Furria.Infrastructure.Authorization;
using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace Furria.Infrastructure.Club;

public sealed class CalendarPushRecipients
{
    private readonly AppDbContext _dbContext;
    private readonly IServiceScopeFactory _scopeFactory;

    public CalendarPushRecipients(AppDbContext dbContext, IServiceScopeFactory scopeFactory)
    {
        _dbContext = dbContext;
        _scopeFactory = scopeFactory;
    }

    public async Task<IReadOnlyList<CalendarPushRecipient>> ReachedAsync(
        CalendarPushReach reach,
        CancellationToken ct
    )
    {
        var candidates = (await CandidatesAsync(reach, ct))
            .Where(candidate => !reach.SkippedPersonIds.Contains(candidate.PersonId))
            .ToList();
        var tiesByPerson = await _dbContext.CalendarTiesOfManyAsync(
            [.. candidates.Select(candidate => candidate.PersonId)],
            reach.Today,
            ct
        );

        var reached = new List<CalendarPushRecipient>();
        foreach (var candidate in candidates)
        {
            var ties = tiesByPerson[candidate.PersonId];
            if (
                CalendarPushRules.MayConcern(reach.Reason, reach.Entry, ties)
                && ties.Sees(reach.Entry, await RightsOfAsync(candidate.AccountId, ct))
            )
                reached.Add(candidate);
        }

        return reached;
    }

    public async Task<IReadOnlyList<int>> SeersAsync(
        int calendarEntryId,
        PushTopic topic,
        DateOnly today,
        CancellationToken ct
    )
    {
        var row = await _dbContext
            .CalendarEntries.AsNoTracking()
            .Where(entry => entry.Id == calendarEntryId)
            .Select(EntryFactsRows.Projection)
            .SingleOrDefaultAsync(ct);
        if (row is null)
            return [];

        var entry = row.ToFacts();
        var candidates = await _dbContext
            .PushableAccounts(topic)
            .OrderBy(account => account.Id)
            .Select(account => new CalendarPushRecipient(account.Id, account.PersonId!.Value))
            .ToListAsync(ct);
        var tiesByPerson = await _dbContext.CalendarTiesOfManyAsync(
            [.. candidates.Select(candidate => candidate.PersonId)],
            today,
            ct
        );

        var seers = new List<int>();
        foreach (var candidate in candidates)
            if (
                tiesByPerson[candidate.PersonId]
                    .Sees(entry, await RightsOfAsync(candidate.AccountId, ct))
            )
                seers.Add(candidate.AccountId);

        return seers;
    }

    private Task<List<CalendarPushRecipient>> CandidatesAsync(
        CalendarPushReach reach,
        CancellationToken ct
    )
    {
        var accounts = _dbContext.PushableAccounts(CalendarPushRules.TopicOf(reach.Reason));

        if (reach.ActorPersonId is { } actorPersonId)
            accounts = accounts.Where(account => account.PersonId != actorPersonId);

        if (!CalendarPushRules.ReachesEveryoneConcerned(reach.Reason))
        {
            var personIds = reach.AddressedPersonIds;
            accounts = accounts.Where(account => personIds.Contains(account.PersonId!.Value));
        }

        return accounts
            .OrderBy(account => account.Id)
            .Select(account => new CalendarPushRecipient(account.Id, account.PersonId!.Value))
            .ToListAsync(ct);
    }

    private async Task<CalendarRights> RightsOfAsync(int accountId, CancellationToken ct)
    {
        await using var scope = _scopeFactory.CreateAsyncScope();
        var authorizer = scope.ServiceProvider.GetRequiredService<PermissionAuthorizer>();

        return new CalendarRights(
            HoldsClubRead: await authorizer.IsGrantedAsync(
                accountId,
                FurriaPermissions.ClubRead,
                ct
            ),
            ManagesClubCalendar: await authorizer.IsGrantedAsync(
                accountId,
                FurriaPermissions.CalendarManageClub,
                ct
            )
        );
    }
}
