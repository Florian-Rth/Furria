using System.Diagnostics.Contracts;
using Furria.Core.LiveDirection;
using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.LiveDirection;

public sealed class LivePushStaging
{
    private readonly AppDbContext _dbContext;
    private readonly TimeProvider _timeProvider;

    public LivePushStaging(AppDbContext dbContext, TimeProvider timeProvider)
    {
        _dbContext = dbContext;
        _timeProvider = timeProvider;
    }

    public async Task StageAsync(LivePushStage stage, CancellationToken ct)
    {
        var actsWithGroup = await ActsWithGroupAsync(stage, ct);
        var pending = await _dbContext
            .OutboxLivePushes.Where(push => push.LiveEveningId == stage.LiveEveningId)
            .ToListAsync(ct);
        var dueAt = _timeProvider.GetUtcNow() + LivePushes.Wait;
        _dbContext.OutboxLivePushes.RemoveRange(StaleCallsOf(pending, stage.CalledActId));

        if (stage.CalledActId is { } calledActId && actsWithGroup.Contains(calledActId))
            await StageCallAsync(stage.LiveEveningId, calledActId, pending, dueAt, ct);

        foreach (var change in stage.NumberChanges.Where(c => actsWithGroup.Contains(c.ActId)))
            StageOrderChange(stage.LiveEveningId, change, pending, dueAt);

        if (stage.AnnouncesStart && !pending.Any(push => push.Kind == LivePushKind.Started))
            _dbContext.OutboxLivePushes.Add(
                new OutboxLivePush
                {
                    LiveEveningId = stage.LiveEveningId,
                    Kind = LivePushKind.Started,
                    DueAt = dueAt,
                }
            );

        await _dbContext.SaveChangesAsync(ct);
    }

    [Pure]
    private static IEnumerable<OutboxLivePush> StaleCallsOf(
        IReadOnlyList<OutboxLivePush> pending,
        int? calledActId
    ) => pending.Where(push => push.Kind == LivePushKind.Call && push.ActId != calledActId);

    [Pure]
    private static OutboxLivePush? PendingOf(
        IReadOnlyList<OutboxLivePush> pending,
        LivePushKind kind,
        int actId
    ) => pending.SingleOrDefault(push => push.Kind == kind && push.ActId == actId);

    private async Task StageCallAsync(
        int liveEveningId,
        int actId,
        IReadOnlyList<OutboxLivePush> pending,
        DateTimeOffset dueAt,
        CancellationToken ct
    )
    {
        var isCalled = await _dbContext.LiveCalls.AnyAsync(
            call => call.LiveEveningId == liveEveningId && call.ActId == actId,
            ct
        );
        if (isCalled)
            return;

        if (PendingOf(pending, LivePushKind.Call, actId) is { } waiting)
        {
            waiting.DueAt = dueAt;
            return;
        }

        _dbContext.OutboxLivePushes.Add(
            new OutboxLivePush
            {
                LiveEveningId = liveEveningId,
                Kind = LivePushKind.Call,
                ActId = actId,
                DueAt = dueAt,
            }
        );
    }

    private void StageOrderChange(
        int liveEveningId,
        LiveNumberChange change,
        IReadOnlyList<OutboxLivePush> pending,
        DateTimeOffset dueAt
    )
    {
        if (PendingOf(pending, LivePushKind.OrderChanged, change.ActId) is { } waiting)
        {
            waiting.DueAt = dueAt;
            return;
        }

        _dbContext.OutboxLivePushes.Add(
            new OutboxLivePush
            {
                LiveEveningId = liveEveningId,
                Kind = LivePushKind.OrderChanged,
                ActId = change.ActId,
                NumberBefore = change.NumberBefore,
                DueAt = dueAt,
            }
        );
    }

    private async Task<HashSet<int>> ActsWithGroupAsync(LivePushStage stage, CancellationToken ct)
    {
        List<int> actIds =
        [
            .. stage.NumberChanges.Select(change => change.ActId),
            .. stage.CalledActId is { } calledActId ? [calledActId] : Array.Empty<int>(),
        ];

        return await _dbContext
            .Acts.Where(act => actIds.Contains(act.Id) && act.GroupId != null)
            .Select(act => act.Id)
            .ToHashSetAsync(ct);
    }
}
