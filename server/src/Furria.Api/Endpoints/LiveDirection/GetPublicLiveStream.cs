using System.Diagnostics.Contracts;
using FastEndpoints;
using Furria.Api.Streaming;
using Furria.Application.LiveDirection;
using Furria.Core.LiveDirection;
using Furria.Infrastructure.LiveDirection;

namespace Furria.Api.Endpoints.LiveDirection;

public sealed class GetPublicLiveStream : EndpointWithoutRequest<GetPublicLiveStreamResponse>
{
    private static readonly GetPublicLiveStreamResponse ReadyLine = new()
    {
        Kind = PublicLiveLineKind.Ready,
        Evening = null,
    };
    private static readonly GetPublicLiveStreamResponse PingLine = new()
    {
        Kind = PublicLiveLineKind.Ping,
        Evening = null,
    };

    private readonly LiveStage _liveStage;

    public GetPublicLiveStream(LiveStage liveStage)
    {
        _liveStage = liveStage;
    }

    public override void Configure()
    {
        Get("public/live/stream");
        AllowAnonymous();
    }

    public override async Task HandleAsync(CancellationToken ct)
    {
        using var listener = _liveStage.Listen();
        try
        {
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
        catch (Exception) when (ct.IsCancellationRequested) { }
    }

    private Task WriteLineAsync(GetPublicLiveStreamResponse line, CancellationToken ct) =>
        JsonLines.WriteAsync(HttpContext, line, JsonLines.Options, ct);

    [Pure]
    private static GetPublicLiveStreamResponse ToLine(LiveStageSnapshot snapshot) =>
        new()
        {
            Kind = PublicLiveLineKind.Evening,
            Evening = snapshot.Evening is { } evening ? ToDto(evening) : null,
        };

    [Pure]
    private static PublicLiveEveningDto ToDto(PublicLiveEveningDetails evening) =>
        new()
        {
            EventId = evening.EventId,
            Title = evening.Title,
            StartsAt = evening.StartsAt,
            EventPath = evening.EventPath,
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
}

public enum PublicLiveLineKind
{
    Ready = 1,
    Evening = 2,
    Ping = 3,
}

public sealed record PublicLiveEveningDto
{
    public required int EventId { get; init; }

    public required string Title { get; init; }

    public required DateTimeOffset StartsAt { get; init; }

    public required string EventPath { get; init; }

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
