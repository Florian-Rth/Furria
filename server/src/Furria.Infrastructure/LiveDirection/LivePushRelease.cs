using System.Diagnostics.Contracts;
using Furria.Application.Results;
using Furria.Core.Club;
using Furria.Core.LiveDirection;
using Furria.Core.Push;
using Furria.Core.Ties;
using Furria.Infrastructure.Club;
using Furria.Infrastructure.Persistence;
using Furria.Infrastructure.Push;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace Furria.Infrastructure.LiveDirection;

public sealed class LivePushRelease
{
    private readonly AppDbContext _dbContext;
    private readonly TimeProvider _timeProvider;
    private readonly ILogger<LivePushRelease> _logger;

    public LivePushRelease(
        AppDbContext dbContext,
        TimeProvider timeProvider,
        ILogger<LivePushRelease> logger
    )
    {
        _dbContext = dbContext;
        _timeProvider = timeProvider;
        _logger = logger;
    }

    public async Task<bool> ReleaseNextAsync(CancellationToken ct)
    {
        var now = _timeProvider.GetUtcNow();
        if (await DueIdAsync(now, ct) is not { } pushId)
            return false;

        try
        {
            await _dbContext.UnderLiveDirectionLockAsync(
                async () =>
                {
                    await ReleaseLockedAsync(pushId, now, ct);
                    return Result.Success();
                },
                ct
            );
        }
        catch (Exception exception) when (!ct.IsCancellationRequested)
        {
            await DropAsync(pushId, exception, ct);
        }

        return true;
    }

    public async Task<TimeSpan> PatienceAsync(TimeSpan longest, CancellationToken ct)
    {
        var earliest = await _dbContext
            .OutboxLivePushes.AsNoTracking()
            .OrderBy(push => push.DueAt)
            .Select(push => (DateTimeOffset?)push.DueAt)
            .FirstOrDefaultAsync(ct);

        return PatienceUntil(earliest, _timeProvider.GetUtcNow(), longest);
    }

    [Pure]
    private static TimeSpan PatienceUntil(
        DateTimeOffset? earliest,
        DateTimeOffset now,
        TimeSpan longest
    )
    {
        if (earliest is not { } dueAt)
            return longest;

        var untilDue = dueAt - now;
        if (untilDue <= TimeSpan.Zero)
            return TimeSpan.Zero;

        return untilDue < longest ? untilDue : longest;
    }

    [Pure]
    private static bool IsStillTrue(OutboxLivePush push, LivePushFacts facts) =>
        facts.IsLive
        && (
            push.Kind == LivePushKind.Call
                ? !facts.IsCalled && LivePushes.CalledActOf(facts.State, facts.Order) == push.ActId
                : LivePushes.IsOrderChangeTrue(
                    facts.State,
                    facts.Order,
                    new LiveNumberChange(push.ActId, push.NumberBefore)
                )
        );

    private Task<long?> DueIdAsync(DateTimeOffset now, CancellationToken ct) =>
        _dbContext
            .OutboxLivePushes.AsNoTracking()
            .Where(push => push.DueAt <= now)
            .OrderBy(push => push.DueAt)
            .ThenBy(push => push.Id)
            .Select(push => (long?)push.Id)
            .FirstOrDefaultAsync(ct);

    private async Task DropAsync(long pushId, Exception exception, CancellationToken ct)
    {
        _logger.LogWarning(exception, "Live push {LivePushId} dropped after it failed", pushId);
        _dbContext.ChangeTracker.Clear();
        await _dbContext.OutboxLivePushes.Where(push => push.Id == pushId).ExecuteDeleteAsync(ct);
    }

    private async Task ReleaseLockedAsync(long pushId, DateTimeOffset now, CancellationToken ct)
    {
        var push = await _dbContext
            .OutboxLivePushes.AsNoTracking()
            .SingleOrDefaultAsync(push => push.Id == pushId, ct);
        if (push is null)
            return;

        var evening = await _dbContext
            .LiveEvenings.AsNoTracking()
            .Include(evening => evening.Lines)
            .SingleAsync(evening => evening.Id == push.LiveEveningId, ct);
        var facts = new LivePushFacts(
            evening.EndedAt is null,
            LiveEveningOrders.StateOf(evening),
            await _dbContext.OrderOfAsync(evening, ct),
            await _dbContext.LiveCalls.AnyAsync(
                call => call.LiveEveningId == push.LiveEveningId && call.ActId == push.ActId,
                ct
            )
        );

        if (IsStillTrue(push, facts))
            await SendAsync(push, evening, facts.Order, now, ct);
        else
            _logger.LogInformation(
                "Live push {LivePushKind} for act {ActId} of live evening {LiveEveningId} dropped, no longer true",
                push.Kind,
                push.ActId,
                push.LiveEveningId
            );

        await _dbContext.SaveChangesAsync(ct);
        await _dbContext.OutboxLivePushes.Where(row => row.Id == pushId).ExecuteDeleteAsync(ct);
    }

    private async Task SendAsync(
        OutboxLivePush push,
        LiveEvening evening,
        IReadOnlyList<int> order,
        DateTimeOffset now,
        CancellationToken ct
    )
    {
        if (push.Kind == LivePushKind.Call)
            _dbContext.LiveCalls.Add(
                new LiveCall
                {
                    LiveEveningId = push.LiveEveningId,
                    ActId = push.ActId,
                    CalledAt = now,
                }
            );

        var act = await _dbContext
            .Acts.AsNoTracking()
            .Where(act => act.Id == push.ActId)
            .Select(act => new
            {
                act.Name,
                act.GroupId,
                EventTitle = _dbContext
                    .CalendarEntries.Where(entry => entry.Id == evening.CalendarEntryId)
                    .Select(entry => entry.Title)
                    .Single(),
            })
            .SingleAsync(ct);
        var notice = new LivePushNotice
        {
            LiveEveningId = evening.Id,
            EventId = evening.CalendarEntryId,
            IsTrial = evening.IsTrial,
            Kind = push.Kind,
            ActId = push.ActId,
            ActName = act.Name,
            EventTitle = act.EventTitle,
            NumberNow = LivePushes.NumberOf(order, push.ActId),
        };
        var recipients = await RecipientsAsync(evening, act.GroupId, ct);

        _dbContext.OutboxPushes.AddRange(
            recipients.Select(accountId => LivePushMessages.For(notice, accountId, now))
        );
        _logger.LogInformation(
            "Live push {LivePushKind} for act {ActId} of live evening {LiveEveningId} queued for {RecipientAccounts} accounts",
            push.Kind,
            push.ActId,
            push.LiveEveningId,
            recipients.Count
        );
    }

    private Task<List<int>> RecipientsAsync(LiveEvening evening, int? groupId, CancellationToken ct)
    {
        if (evening.IsTrial)
            return StarterAsync(evening.StartedByAccountId, ct);

        return groupId is { } performingGroupId
            ? MembersAsync(performingGroupId, ct)
            : Task.FromResult(new List<int>());
    }

    private Task<List<int>> MembersAsync(int groupId, CancellationToken ct)
    {
        var today = ClubClock.Today(_timeProvider);
        var memberIds = _dbContext
            .GroupMemberships.Where(Conferring.GroupMemberships(today))
            .Where(membership => membership.GroupId == groupId)
            .Select(membership => (int?)membership.PersonId);

        return _dbContext
            .PushableAccounts(PushTopic.Appearances)
            .Where(account => memberIds.Contains(account.PersonId))
            .OrderBy(account => account.Id)
            .Select(account => account.Id)
            .ToListAsync(ct);
    }

    private Task<List<int>> StarterAsync(int? starterAccountId, CancellationToken ct) =>
        _dbContext
            .PushableLogins(PushTopic.Appearances)
            .Where(account => account.Id == starterAccountId)
            .Select(account => account.Id)
            .ToListAsync(ct);

    private sealed record LivePushFacts(
        bool IsLive,
        LiveState State,
        IReadOnlyList<int> Order,
        bool IsCalled
    );
}
