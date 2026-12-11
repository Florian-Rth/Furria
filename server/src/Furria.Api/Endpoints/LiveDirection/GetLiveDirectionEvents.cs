using FastEndpoints;
using Furria.Api.Authorization;
using Furria.Application.Authorization;
using Furria.Application.LiveDirection;
using Furria.Infrastructure.LiveDirection;

namespace Furria.Api.Endpoints.LiveDirection;

public sealed class GetLiveDirectionEvents : EndpointWithoutRequest<GetLiveDirectionEventsResponse>
{
    private readonly LiveEveningService _liveEveningService;

    public GetLiveDirectionEvents(LiveEveningService liveEveningService)
    {
        _liveEveningService = liveEveningService;
    }

    public override void Configure()
    {
        Get("live-direction/events");
        Definition.RequirePermission(FurriaPermissions.EventsLiveDirection);
    }

    public override async Task HandleAsync(CancellationToken ct)
    {
        var events = await _liveEveningService.GetEventsAsync(ct);

        await Send.OkAsync(
            new GetLiveDirectionEventsResponse { Events = [.. events.Select(ToDto)] },
            cancellation: ct
        );
    }

    private static LiveDirectionEventSummaryDto ToDto(LiveDirectionEventSummary summary) =>
        new()
        {
            EventId = summary.EventId,
            Title = summary.Title,
            StartsAt = summary.StartsAt,
            State = summary.State,
        };
}

public sealed record GetLiveDirectionEventsResponse
{
    public required IReadOnlyList<LiveDirectionEventSummaryDto> Events { get; init; }
}

public sealed record LiveDirectionEventSummaryDto
{
    public required int EventId { get; init; }

    public required string Title { get; init; }

    public required DateTimeOffset StartsAt { get; init; }

    public required LiveDirectionEventState State { get; init; }
}
