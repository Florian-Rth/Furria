using System.Collections.Frozen;
using System.Diagnostics.Contracts;
using Furria.Application.Changes;
using Furria.Core.Club;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

namespace Furria.Infrastructure.LiveDirection;

public sealed class LiveStageKeeper : BackgroundService
{
    private static readonly TimeSpan DayCheckInterval = TimeSpan.FromMinutes(1);

    private static readonly FrozenSet<DomainChange> StageChanges = new[]
    {
        DomainChange.LiveEvening,
        DomainChange.RunningOrder,
        DomainChange.Event,
        DomainChange.CalendarEntry,
        DomainChange.Act,
        DomainChange.ActKind,
        DomainChange.Group,
        DomainChange.Venue,
    }.ToFrozenSet();

    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ChangeFeed _changeFeed;
    private readonly LiveStage _stage;
    private readonly TimeProvider _timeProvider;
    private readonly ILogger<LiveStageKeeper> _logger;
    private DateOnly _builtFor;

    public LiveStageKeeper(
        IServiceScopeFactory scopeFactory,
        ChangeFeed changeFeed,
        LiveStage stage,
        TimeProvider timeProvider,
        ILogger<LiveStageKeeper> logger
    )
    {
        _scopeFactory = scopeFactory;
        _changeFeed = changeFeed;
        _stage = stage;
        _timeProvider = timeProvider;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        try
        {
            await Task.WhenAll(
                WatchChangesAsync(stoppingToken),
                WatchDayAsync(stoppingToken),
                RebuildAsync(stoppingToken)
            );
        }
        catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested) { }
    }

    private async Task WatchChangesAsync(CancellationToken ct)
    {
        using var subscription = _changeFeed.Subscribe();
        while (true)
        {
            var batch = await subscription.ReadAsync(ct);
            if (_stage.HasListeners && TouchesTheStage(batch))
                _stage.RequestRebuild();
        }
    }

    private async Task WatchDayAsync(CancellationToken ct)
    {
        using var timer = new PeriodicTimer(DayCheckInterval, _timeProvider);
        while (await timer.WaitForNextTickAsync(ct))
        {
            if (_stage.HasListeners && ClubClock.Today(_timeProvider) != _builtFor)
                _stage.RequestRebuild();
        }
    }

    private async Task RebuildAsync(CancellationToken ct)
    {
        while (true)
        {
            await _stage.NextRebuildAsync(ct);
            try
            {
                var day = ClubClock.Today(_timeProvider);
                _stage.Show(await ReadSnapshotAsync(ct));
                _builtFor = day;
            }
            catch (Exception exception) when (!ct.IsCancellationRequested)
            {
                _builtFor = default;
                _logger.LogError(exception, "The live stage could not be rebuilt");
            }
        }
    }

    private async Task<LiveStageSnapshot> ReadSnapshotAsync(CancellationToken ct)
    {
        await using var scope = _scopeFactory.CreateAsyncScope();
        var liveLink = scope.ServiceProvider.GetRequiredService<LiveLinkService>();

        return new LiveStageSnapshot(await liveLink.ReadEveningAsync(ct));
    }

    [Pure]
    private static bool TouchesTheStage(ChangeBatch batch) =>
        batch.IsEverything || batch.Changes.Any(StageChanges.Contains);
}
