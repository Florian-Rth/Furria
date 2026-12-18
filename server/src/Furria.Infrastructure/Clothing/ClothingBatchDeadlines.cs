using Furria.Application.Operations;
using Furria.Infrastructure.Operations;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

namespace Furria.Infrastructure.Clothing;

public sealed class ClothingBatchDeadlines : BackgroundService
{
    private const BackgroundJob Job = BackgroundJob.ClothingBatchDeadlines;

    private static readonly TimeSpan CheckInterval = BackgroundJobSchedule.Every(Job);

    private readonly IServiceScopeFactory _scopeFactory;
    private readonly BackgroundRuns _runs;
    private readonly TimeProvider _timeProvider;
    private readonly ILogger<ClothingBatchDeadlines> _logger;

    public ClothingBatchDeadlines(
        IServiceScopeFactory scopeFactory,
        BackgroundRuns runs,
        TimeProvider timeProvider,
        ILogger<ClothingBatchDeadlines> logger
    )
    {
        _scopeFactory = scopeFactory;
        _runs = runs;
        _timeProvider = timeProvider;
        _logger = logger;
    }

    private async Task PushReachedDeadlinesAsync(CancellationToken ct)
    {
        await using var scope = _scopeFactory.CreateAsyncScope();
        await scope
            .ServiceProvider.GetRequiredService<ClothingBatchService>()
            .PushReachedDeadlinesAsync(ct);
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        using var timer = new PeriodicTimer(CheckInterval, _timeProvider);
        do
        {
            await PushAsync(stoppingToken);
        } while (await timer.WaitForNextTickAsync(stoppingToken));
    }

    public async Task PushAsync(CancellationToken ct)
    {
        try
        {
            await _runs.TrackAsync(Job, () => PushReachedDeadlinesAsync(ct));
        }
        catch (Exception exception) when (exception is not OperationCanceledException)
        {
            _logger.LogWarning(
                "Batch order deadlines not pushed, failure {FailureType}",
                exception.GetType().Name
            );
        }
    }
}
