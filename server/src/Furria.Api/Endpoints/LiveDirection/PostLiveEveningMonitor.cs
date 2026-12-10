using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Endpoints.RunningOrders;
using Furria.Api.Results;
using Furria.Application.Authorization;
using Furria.Application.LiveDirection;
using Furria.Core.LiveDirection;
using Furria.Infrastructure.LiveDirection;

namespace Furria.Api.Endpoints.LiveDirection;

public sealed class PostLiveEveningMonitor
    : Endpoint<PostLiveEveningMonitorRequest, PostLiveEveningMonitorResponse>
{
    private readonly LiveMonitorService _liveMonitorService;
    private readonly LiveEveningService _liveEveningService;

    public PostLiveEveningMonitor(
        LiveMonitorService liveMonitorService,
        LiveEveningService liveEveningService
    )
    {
        _liveMonitorService = liveMonitorService;
        _liveEveningService = liveEveningService;
    }

    public override void Configure()
    {
        Post("live-evenings/{liveEveningId}/monitors");
        Definition.RequirePermission(FurriaPermissions.EventsLiveDirection);
    }

    public override async Task HandleAsync(PostLiveEveningMonitorRequest req, CancellationToken ct)
    {
        var result = await _liveMonitorService.PairAsync(req.LiveEveningId, req.Code, ct);
        if (!result.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(result.Error, ct);
            return;
        }

        var details = await _liveEveningService.GetEventAsync(result.Value, ct);
        if (details is null)
        {
            await Send.NotFoundAsync(ct);
            return;
        }

        await Send.OkAsync(ToResponse(details), cancellation: ct);
    }

    private static PostLiveEveningMonitorResponse ToResponse(LiveDirectionEventDetails details) =>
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

public sealed record PostLiveEveningMonitorRequest
{
    [RouteParam]
    public required int LiveEveningId { get; init; }

    public required string Code { get; init; }
}

public sealed class PostLiveEveningMonitorValidator : Validator<PostLiveEveningMonitorRequest>
{
    public PostLiveEveningMonitorValidator()
    {
        RuleFor(request => request.LiveEveningId).GreaterThan(0);
        RuleFor(request => request.Code)
            .NotEmpty()
            .MaximumLength(LiveMonitorCode.PresentedMaxLength);
    }
}

public sealed record PostLiveEveningMonitorResponse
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
