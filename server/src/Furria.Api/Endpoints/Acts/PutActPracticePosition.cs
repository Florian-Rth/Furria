using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Studio;
using Furria.Infrastructure.Studio;

namespace Furria.Api.Endpoints.Acts;

public sealed class PutActPracticePosition : Endpoint<PutActPracticePositionRequest>
{
    private readonly ActStudioService _studioService;

    public PutActPracticePosition(ActStudioService studioService)
    {
        _studioService = studioService;
    }

    public override void Configure()
    {
        Put("acts/{actId}/practice-position");
    }

    public override async Task HandleAsync(PutActPracticePositionRequest req, CancellationToken ct)
    {
        var accountId = User.AccountId();
        if (accountId is null)
        {
            await Send.UnauthorizedAsync(ct);
            return;
        }

        var result = await _studioService.SavePracticePositionAsync(
            accountId.Value,
            new SavePracticePositionCommand { ActId = req.ActId, StepId = req.StepId },
            ct
        );
        if (!result.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(result.Error, ct);
            return;
        }

        await Send.NoContentAsync(ct);
    }
}

public sealed record PutActPracticePositionRequest
{
    [RouteParam]
    public required int ActId { get; init; }

    public required int StepId { get; init; }
}

public sealed class PutActPracticePositionValidator : Validator<PutActPracticePositionRequest>
{
    public PutActPracticePositionValidator()
    {
        RuleFor(request => request.ActId).GreaterThan(0);
        RuleFor(request => request.StepId).GreaterThan(0);
    }
}
