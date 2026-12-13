using FastEndpoints;
using Furria.Api.Authorization;
using Furria.Application.LiveDirection;
using Furria.Core.LiveDirection;
using Furria.Infrastructure.LiveDirection;

namespace Furria.Api.Endpoints.LiveDirection;

public sealed class GetCurrentLiveEvening : EndpointWithoutRequest<GetCurrentLiveEveningResponse>
{
    private readonly LiveFollowService _liveFollowService;

    public GetCurrentLiveEvening(LiveFollowService liveFollowService)
    {
        _liveFollowService = liveFollowService;
    }

    public override void Configure()
    {
        Get("live-evenings/current");
    }

    public override async Task HandleAsync(CancellationToken ct)
    {
        if (User.AccountId() is not { } accountId)
        {
            await Send.UnauthorizedAsync(ct);
            return;
        }

        var current = await _liveFollowService.GetCurrentAsync(accountId, ct);

        await Send.OkAsync(ToResponse(current), cancellation: ct);
    }

    private static GetCurrentLiveEveningResponse ToResponse(CurrentLiveDetails current) =>
        new()
        {
            Live = current.Live is { } live ? ToDto(live) : null,
            NextToRun = current.NextToRun is { } next
                ? new LiveDirectionEventSummaryDto
                {
                    EventId = next.EventId,
                    Title = next.Title,
                    StartsAt = next.StartsAt,
                    State = next.State,
                }
                : null,
        };

    private static CurrentLiveEveningDto ToDto(CurrentLiveEveningDetails live) =>
        new()
        {
            EventId = live.EventId,
            Title = live.Title,
            Trial = live.IsTrial,
            Phase = live.Phase,
            OnStage = ToDto(live.OnStage),
            Next = ToDto(live.Next),
        };

    private static CurrentLiveActDto? ToDto(CurrentLiveActDetails? act) =>
        act is null
            ? null
            : new()
            {
                ActId = act.ActId,
                Name = act.Name,
                Own = act.IsOwn,
            };
}

public sealed record GetCurrentLiveEveningResponse
{
    public required CurrentLiveEveningDto? Live { get; init; }

    public required LiveDirectionEventSummaryDto? NextToRun { get; init; }
}

public sealed record CurrentLiveEveningDto
{
    public required int EventId { get; init; }

    public required string Title { get; init; }

    public required bool Trial { get; init; }

    public required LiveEveningPhase Phase { get; init; }

    public required CurrentLiveActDto? OnStage { get; init; }

    public required CurrentLiveActDto? Next { get; init; }
}

public sealed record CurrentLiveActDto
{
    public required int ActId { get; init; }

    public required string Name { get; init; }

    public required bool Own { get; init; }
}
