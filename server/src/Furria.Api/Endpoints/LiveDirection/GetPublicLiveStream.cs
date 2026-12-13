using System.Diagnostics.Contracts;
using FastEndpoints;
using Furria.Api.Streaming;
using Furria.Application.Changes;
using Furria.Application.LiveDirection;
using Furria.Core.LiveDirection;
using Furria.Infrastructure.LiveDirection;

namespace Furria.Api.Endpoints.LiveDirection;

public sealed class GetPublicLiveStream : EndpointWithoutRequest<GetPublicLiveStreamResponse>
{
    public const string MonitorKeyHeader = "X-Live-Monitor-Key";

    private static readonly GetPublicLiveStreamResponse ReadyLine = BareLine(
        PublicLiveLineKind.Ready
    );
    private static readonly GetPublicLiveStreamResponse PingLine = BareLine(
        PublicLiveLineKind.Ping
    );
    private static readonly GetPublicLiveStreamResponse UnpairedLine = BareLine(
        PublicLiveLineKind.Unpaired
    );

    private readonly LiveStage _liveStage;
    private readonly ChangeFeed _changeFeed;
    private readonly LiveMonitorService _liveMonitorService;

    public GetPublicLiveStream(
        LiveStage liveStage,
        ChangeFeed changeFeed,
        LiveMonitorService liveMonitorService
    )
    {
        _liveStage = liveStage;
        _changeFeed = changeFeed;
        _liveMonitorService = liveMonitorService;
    }

    public override void Configure()
    {
        Get("public/live/stream");
        AllowAnonymous();
    }

    public override async Task HandleAsync(CancellationToken ct)
    {
        try
        {
            if (HttpContext.Request.Headers.TryGetValue(MonitorKeyHeader, out var key))
                await FollowMonitorAsync(key.ToString(), ct);
            else
                await FollowLiveLinkAsync(ct);
        }
        catch (Exception) when (ct.IsCancellationRequested) { }
    }

    private async Task FollowLiveLinkAsync(CancellationToken ct)
    {
        using var listener = _liveStage.Listen();
        await WriteLineAsync(ReadyLine, ct);
        while (true)
            await WriteLineAsync(
                await JsonLines.NextOrHeartbeatAsync(
                    async token => ToLine(await listener.ReadAsync(token)),
                    PingLine,
                    ct
                ),
                ct
            );
    }

    private async Task FollowMonitorAsync(string key, CancellationToken ct)
    {
        using var subscription = _changeFeed.Subscribe();
        await WriteLineAsync(ReadyLine, ct);
        var shown = await _liveMonitorService.ReadAsync(key, ct);
        await WriteLineAsync(ToLine(shown), ct);
        while (shown.Kind != LiveMonitorViewKind.Unpaired)
        {
            var touched = await JsonLines.NextOrHeartbeatAsync(
                token => MonitorTouchedAsync(subscription, token),
                false,
                ct
            );
            var view = await _liveMonitorService.ReadAsync(key, ct);
            if (view != shown)
                await WriteLineAsync(ToLine(view), ct);
            else if (!touched)
                await WriteLineAsync(PingLine, ct);
            shown = view;
        }
    }

    private static async ValueTask<bool> MonitorTouchedAsync(
        ChangeSubscription subscription,
        CancellationToken ct
    )
    {
        while (!LiveStageChanges.TouchesAMonitor(await subscription.ReadAsync(ct))) { }

        return true;
    }

    private Task WriteLineAsync(GetPublicLiveStreamResponse line, CancellationToken ct) =>
        JsonLines.WriteAsync(HttpContext, line, JsonLines.Options, ct);

    [Pure]
    private static GetPublicLiveStreamResponse ToLine(LiveStageSnapshot snapshot) =>
        new()
        {
            Kind = PublicLiveLineKind.Evening,
            Evening = snapshot.Evening is { } evening ? ToDto(evening) : null,
            Pairing = null,
        };

    [Pure]
    private static GetPublicLiveStreamResponse ToLine(LiveMonitorView view) =>
        view switch
        {
            { Kind: LiveMonitorViewKind.Evening, Evening: { } evening } => new()
            {
                Kind = PublicLiveLineKind.Evening,
                Evening = ToDto(evening),
                Pairing = null,
            },
            { Kind: LiveMonitorViewKind.Pairing, Code: { } code, CodeExpiresAt: { } expiresAt } =>
                new()
                {
                    Kind = PublicLiveLineKind.Pairing,
                    Evening = null,
                    Pairing = new LiveMonitorPairingDto { Code = code, ExpiresAt = expiresAt },
                },
            _ => UnpairedLine,
        };

    [Pure]
    private static GetPublicLiveStreamResponse BareLine(PublicLiveLineKind kind) =>
        new()
        {
            Kind = kind,
            Evening = null,
            Pairing = null,
        };

    [Pure]
    private static PublicLiveEveningDto ToDto(PublicLiveEveningDetails evening) =>
        new()
        {
            EventId = evening.EventId,
            Title = evening.Title,
            StartsAt = evening.StartsAt,
            EventPath = evening.EventPath,
            Trial = evening.IsTrial,
            Phase = evening.Phase,
            Version = evening.Version,
            Lines =
            [
                .. evening.Lines.Select(line => new PublicLiveLineDto
                {
                    ActId = line.ActId,
                    Name = line.Name,
                    GroupName = line.GroupName,
                    State = line.State,
                }),
            ],
        };
}

public sealed record GetPublicLiveStreamResponse
{
    public required PublicLiveLineKind Kind { get; init; }

    public required PublicLiveEveningDto? Evening { get; init; }

    public required LiveMonitorPairingDto? Pairing { get; init; }
}

public enum PublicLiveLineKind
{
    Ready = 1,
    Evening = 2,
    Ping = 3,
    Pairing = 4,
    Unpaired = 5,
}

public sealed record LiveMonitorPairingDto
{
    public required string Code { get; init; }

    public required DateTimeOffset ExpiresAt { get; init; }
}

public sealed record PublicLiveEveningDto
{
    public required int EventId { get; init; }

    public required string Title { get; init; }

    public required DateTimeOffset StartsAt { get; init; }

    public required string EventPath { get; init; }

    public required bool Trial { get; init; }

    public required LiveEveningPhase? Phase { get; init; }

    public required int? Version { get; init; }

    public required IReadOnlyList<PublicLiveLineDto> Lines { get; init; }
}

public sealed record PublicLiveLineDto
{
    public required int ActId { get; init; }

    public required string Name { get; init; }

    public required string? GroupName { get; init; }

    public required LiveLineState State { get; init; }
}
