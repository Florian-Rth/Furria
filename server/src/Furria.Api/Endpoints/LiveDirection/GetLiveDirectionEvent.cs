using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Endpoints.RunningOrders;
using Furria.Api.Results;
using Furria.Application.Authorization;
using Furria.Application.LiveDirection;
using Furria.Infrastructure.LiveDirection;

namespace Furria.Api.Endpoints.LiveDirection;

public sealed class GetLiveDirectionEvent
    : Endpoint<GetLiveDirectionEventRequest, GetLiveDirectionEventResponse>
{
    private readonly LiveEveningService _liveEveningService;

    public GetLiveDirectionEvent(LiveEveningService liveEveningService)
    {
        _liveEveningService = liveEveningService;
    }

    public override void Configure()
    {
        Get("live-direction/events/{eventId}");
        Definition.RequirePermission(FurriaPermissions.EventsLiveDirection);
    }

    public override async Task HandleAsync(GetLiveDirectionEventRequest req, CancellationToken ct)
    {
        var details = await _liveEveningService.GetEventAsync(req.EventId, ct);
        if (details is null)
        {
            await Send.NotFoundAsync(ct);
            return;
        }

        await Send.OkAsync(ToResponse(details), cancellation: ct);
    }

    private static GetLiveDirectionEventResponse ToResponse(LiveDirectionEventDetails details) =>
        new()
        {
            EventId = details.EventId,
            Title = details.Title,
            StartsAt = details.StartsAt,
            State = details.State,
            Evening = LiveEveningDto.From(details.Evening),
            Lines = [.. details.Lines.Select(LiveDirectionLineDto.From)],
            AddableActs = [.. details.AddableActs.Select(RunningOrderActDto.From)],
            Review = LiveDirectionReviewDto.From(details.Review),
            WaitingPushes = [.. details.WaitingPushes.Select(LiveWaitingPushDto.From)],
            Monitors = [.. details.Monitors.Select(LiveMonitorDto.From)],
        };
}

public sealed record GetLiveDirectionEventRequest
{
    [RouteParam]
    public required int EventId { get; init; }
}

public sealed class GetLiveDirectionEventValidator : Validator<GetLiveDirectionEventRequest>
{
    public GetLiveDirectionEventValidator()
    {
        RuleFor(request => request.EventId).GreaterThan(0);
    }
}

public sealed record GetLiveDirectionEventResponse
{
    public required int EventId { get; init; }

    public required string Title { get; init; }

    public required DateTimeOffset StartsAt { get; init; }

    public required LiveDirectionEventState State { get; init; }

    public required LiveEveningDto? Evening { get; init; }

    public required IReadOnlyList<LiveDirectionLineDto> Lines { get; init; }

    public required IReadOnlyList<RunningOrderActDto> AddableActs { get; init; }

    public required LiveDirectionReviewDto Review { get; init; }

    public required IReadOnlyList<LiveWaitingPushDto> WaitingPushes { get; init; }

    public required IReadOnlyList<LiveMonitorDto> Monitors { get; init; }
}
