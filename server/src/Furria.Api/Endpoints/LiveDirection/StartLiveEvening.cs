using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Endpoints.RunningOrders;
using Furria.Api.Results;
using Furria.Application.Authorization;
using Furria.Application.LiveDirection;
using Furria.Infrastructure.LiveDirection;

namespace Furria.Api.Endpoints.LiveDirection;

public sealed class StartLiveEvening : Endpoint<StartLiveEveningRequest, StartLiveEveningResponse>
{
    private readonly LiveEveningService _liveEveningService;

    public StartLiveEvening(LiveEveningService liveEveningService)
    {
        _liveEveningService = liveEveningService;
    }

    public override void Configure()
    {
        Post("live-direction/events/{eventId}/live");
        Definition.RequirePermission(FurriaPermissions.EventsLiveDirection);
    }

    public override async Task HandleAsync(StartLiveEveningRequest req, CancellationToken ct)
    {
        var result = await _liveEveningService.StartAsync(
            new StartLiveEveningCommand
            {
                EventId = req.EventId,
                IsTrial = req.Trial,
                StartedByAccountId = User.AccountId(),
            },
            ct
        );
        if (!result.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(result.Error, ct);
            return;
        }

        await Send.OkAsync(ToResponse(result.Value), cancellation: ct);
    }

    private static StartLiveEveningResponse ToResponse(LiveDirectionEventDetails details) =>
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

public sealed record StartLiveEveningRequest
{
    [RouteParam]
    public required int EventId { get; init; }

    public required bool Trial { get; init; }
}

public sealed class StartLiveEveningValidator : Validator<StartLiveEveningRequest>
{
    public StartLiveEveningValidator()
    {
        RuleFor(request => request.EventId).GreaterThan(0);
    }
}

public sealed record StartLiveEveningResponse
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
