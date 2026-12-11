using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Endpoints.RunningOrders;
using Furria.Api.Results;
using Furria.Application.Authorization;
using Furria.Application.LiveDirection;
using Furria.Infrastructure.LiveDirection;

namespace Furria.Api.Endpoints.LiveDirection;

public sealed class StepBackLiveEvening
    : Endpoint<StepBackLiveEveningRequest, StepBackLiveEveningResponse>
{
    private readonly LiveEveningService _liveEveningService;

    public StepBackLiveEvening(LiveEveningService liveEveningService)
    {
        _liveEveningService = liveEveningService;
    }

    public override void Configure()
    {
        Post("live-evenings/{liveEveningId}/back");
        Definition.RequirePermission(FurriaPermissions.EventsLiveDirection);
    }

    public override async Task HandleAsync(StepBackLiveEveningRequest req, CancellationToken ct)
    {
        var result = await _liveEveningService.BackAsync(req.LiveEveningId, req.Version, ct);
        if (!result.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(result.Error, ct);
            return;
        }

        await Send.OkAsync(ToResponse(result.Value), cancellation: ct);
    }

    private static StepBackLiveEveningResponse ToResponse(LiveDirectionEventDetails details) =>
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

public sealed record StepBackLiveEveningRequest
{
    [RouteParam]
    public required int LiveEveningId { get; init; }

    public required int Version { get; init; }
}

public sealed class StepBackLiveEveningValidator : Validator<StepBackLiveEveningRequest>
{
    public StepBackLiveEveningValidator()
    {
        RuleFor(request => request.LiveEveningId).GreaterThan(0);
        RuleFor(request => request.Version).GreaterThan(0);
    }
}

public sealed record StepBackLiveEveningResponse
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
