using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Endpoints.LiveDirection;
using Furria.Api.Endpoints.RunningOrders;
using Furria.Api.Results;
using Furria.Application.LiveDirection;
using Furria.Core.LiveDirection;
using Furria.Infrastructure.LiveDirection;

namespace Furria.Api.Endpoints.Calendar;

public sealed class GetCalendarEntryLive
    : Endpoint<GetCalendarEntryLiveRequest, GetCalendarEntryLiveResponse>
{
    private readonly LiveFollowService _liveFollowService;

    public GetCalendarEntryLive(LiveFollowService liveFollowService)
    {
        _liveFollowService = liveFollowService;
    }

    public override void Configure()
    {
        Get("calendar/entries/{calendarEntryId}/live");
    }

    public override async Task HandleAsync(GetCalendarEntryLiveRequest req, CancellationToken ct)
    {
        if (User.AccountId() is not { } accountId)
        {
            await Send.UnauthorizedAsync(ct);
            return;
        }

        var result = await _liveFollowService.GetEveningAsync(accountId, req.CalendarEntryId, ct);
        if (!result.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(result.Error, ct);
            return;
        }

        await Send.OkAsync(ToResponse(result.Value), cancellation: ct);
    }

    private static GetCalendarEntryLiveResponse ToResponse(MemberLiveEveningDetails details) =>
        new()
        {
            CalendarEntryId = details.EventId,
            Title = details.Title,
            StartsAt = details.StartsAt,
            Evening = LiveEveningDto.From(details.Evening),
            Lines = [.. details.Lines.Select(ToDto)],
        };

    private static MemberLiveLineDto ToDto(MemberLiveLineDetails line) =>
        new()
        {
            ActId = line.ActId,
            Name = line.Name,
            ActKind = ActKindDto.From(line.ActKind),
            Group = ActGroupDto.From(line.Group),
            Position = line.Position,
            Own = line.IsOwn,
            State = line.State,
        };
}

public sealed record GetCalendarEntryLiveRequest
{
    [RouteParam]
    public required int CalendarEntryId { get; init; }
}

public sealed class GetCalendarEntryLiveValidator : Validator<GetCalendarEntryLiveRequest>
{
    public GetCalendarEntryLiveValidator()
    {
        RuleFor(request => request.CalendarEntryId).GreaterThan(0);
    }
}

public sealed record GetCalendarEntryLiveResponse
{
    public required int CalendarEntryId { get; init; }

    public required string Title { get; init; }

    public required DateTimeOffset StartsAt { get; init; }

    public required LiveEveningDto? Evening { get; init; }

    public required IReadOnlyList<MemberLiveLineDto> Lines { get; init; }
}

public sealed record MemberLiveLineDto
{
    public required int ActId { get; init; }

    public required string Name { get; init; }

    public required ActKindDto? ActKind { get; init; }

    public required ActGroupDto? Group { get; init; }

    public required int Position { get; init; }

    public required bool Own { get; init; }

    public required LiveLineState State { get; init; }
}
