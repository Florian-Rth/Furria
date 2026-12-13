using FastEndpoints;
using Furria.Api.RateLimiting;
using Furria.Application.LiveDirection;
using Furria.Infrastructure.LiveDirection;

namespace Furria.Api.Endpoints.LiveDirection;

public sealed class PostPublicLiveMonitor : EndpointWithoutRequest<PostPublicLiveMonitorResponse>
{
    private readonly LiveMonitorService _liveMonitorService;

    public PostPublicLiveMonitor(LiveMonitorService liveMonitorService)
    {
        _liveMonitorService = liveMonitorService;
    }

    public override void Configure()
    {
        Post("public/live-monitors");
        AllowAnonymous();
        Options(route => route.RequireRateLimiting(SignedOutRateLimiting.PerIpPolicy));
    }

    public override async Task HandleAsync(CancellationToken ct) =>
        await Send.OkAsync(ToResponse(await _liveMonitorService.CreateAsync(ct)), cancellation: ct);

    private static PostPublicLiveMonitorResponse ToResponse(LiveMonitorPairingDetails pairing) =>
        new()
        {
            Code = pairing.Code,
            Key = pairing.Key,
            CodeExpiresAt = pairing.CodeExpiresAt,
        };
}

public sealed record PostPublicLiveMonitorResponse
{
    public required string Code { get; init; }

    public required string Key { get; init; }

    public required DateTimeOffset CodeExpiresAt { get; init; }
}
