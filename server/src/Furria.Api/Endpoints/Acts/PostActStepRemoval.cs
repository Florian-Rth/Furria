using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Studio;
using Furria.Infrastructure.Studio;

namespace Furria.Api.Endpoints.Acts;

public sealed class PostActStepRemoval
    : Endpoint<PostActStepRemovalRequest, PostActStepRemovalResponse>
{
    private readonly ActStepRemovalService _removalService;

    public PostActStepRemoval(ActStepRemovalService removalService)
    {
        _removalService = removalService;
    }

    public override void Configure()
    {
        Post("acts/{actId}/step-removals");
    }

    public override async Task HandleAsync(PostActStepRemovalRequest req, CancellationToken ct)
    {
        var accountId = User.AccountId();
        if (accountId is null)
        {
            await Send.UnauthorizedAsync(ct);
            return;
        }

        var result = await _removalService.RemoveAsync(
            accountId.Value,
            new RemoveActStepsCommand { ActId = req.ActId, StepIds = req.StepIds },
            ct
        );
        if (!result.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(result.Error, ct);
            return;
        }

        await Send.OkAsync(
            new PostActStepRemovalResponse { RemovalId = result.Value },
            cancellation: ct
        );
    }
}

public sealed record PostActStepRemovalRequest
{
    [RouteParam]
    public required int ActId { get; init; }

    public required IReadOnlyList<int> StepIds { get; init; }
}

public sealed record PostActStepRemovalResponse
{
    public required int RemovalId { get; init; }
}

public sealed class PostActStepRemovalValidator : Validator<PostActStepRemovalRequest>
{
    private const int MostSteps = 500;

    public PostActStepRemovalValidator()
    {
        RuleFor(request => request.ActId).GreaterThan(0);
        RuleFor(request => request.StepIds)
            .Cascade(CascadeMode.Stop)
            .NotEmpty()
            .Must(stepIds => stepIds.Count <= MostSteps);
        RuleForEach(request => request.StepIds).GreaterThan(0);
    }
}
