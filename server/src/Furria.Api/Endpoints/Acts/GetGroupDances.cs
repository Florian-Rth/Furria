using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Studio;
using Furria.Infrastructure.Studio;

namespace Furria.Api.Endpoints.Acts;

public sealed class GetGroupDances : Endpoint<GetGroupDancesRequest, GetGroupDancesResponse>
{
    private readonly ActStudioService _studioService;

    public GetGroupDances(ActStudioService studioService)
    {
        _studioService = studioService;
    }

    public override void Configure()
    {
        Get("groups/{groupId}/dances");
    }

    public override async Task HandleAsync(GetGroupDancesRequest req, CancellationToken ct)
    {
        var accountId = User.AccountId();
        if (accountId is null)
        {
            await Send.UnauthorizedAsync(ct);
            return;
        }

        var result = await _studioService.GetGroupDancesAsync(accountId.Value, req.GroupId, ct);
        if (!result.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(result.Error, ct);
            return;
        }

        await Send.OkAsync(
            new GetGroupDancesResponse
            {
                RelevantSessionYear = result.Value.RelevantSessionYear,
                Current = [.. result.Value.Current.Select(ToDto)],
                Earlier = [.. result.Value.Earlier.Select(ToDto)],
            },
            cancellation: ct
        );
    }

    private static GroupDanceDto ToDto(GroupDanceSummary dance) =>
        new()
        {
            ActId = dance.ActId,
            Name = dance.Name,
            SessionYear = dance.SessionYear,
            Archived = dance.IsArchived,
            ViewerSpot = dance.ViewerSpot,
            StepCount = dance.StepCount,
            VideoCount = dance.VideoCount,
        };
}

public sealed record GetGroupDancesRequest
{
    [RouteParam]
    public required int GroupId { get; init; }
}

public sealed class GetGroupDancesValidator : Validator<GetGroupDancesRequest>
{
    public GetGroupDancesValidator()
    {
        RuleFor(request => request.GroupId).GreaterThan(0);
    }
}

public sealed record GetGroupDancesResponse
{
    public required int RelevantSessionYear { get; init; }

    public required IReadOnlyList<GroupDanceDto> Current { get; init; }

    public required IReadOnlyList<GroupDanceDto> Earlier { get; init; }
}

public sealed record GroupDanceDto
{
    public required int ActId { get; init; }

    public required string Name { get; init; }

    public required int SessionYear { get; init; }

    public required bool Archived { get; init; }

    public required int? ViewerSpot { get; init; }

    public required int StepCount { get; init; }

    public required int VideoCount { get; init; }
}
