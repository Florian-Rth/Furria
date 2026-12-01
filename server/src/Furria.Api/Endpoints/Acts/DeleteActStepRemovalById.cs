using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Studio;
using Furria.Infrastructure.Studio;

namespace Furria.Api.Endpoints.Acts;

public sealed class DeleteActStepRemovalById : Endpoint<DeleteActStepRemovalByIdRequest>
{
    private readonly ActStepRemovalService _removalService;

    public DeleteActStepRemovalById(ActStepRemovalService removalService)
    {
        _removalService = removalService;
    }

    public override void Configure()
    {
        Delete("acts/{actId}/step-removals/{removalId}");
    }

    public override async Task HandleAsync(
        DeleteActStepRemovalByIdRequest req,
        CancellationToken ct
    )
    {
        var accountId = User.AccountId();
        if (accountId is null)
        {
            await Send.UnauthorizedAsync(ct);
            return;
        }

        var result = await _removalService.UndoAsync(
            accountId.Value,
            new UndoActStepRemovalCommand { ActId = req.ActId, RemovalId = req.RemovalId },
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

public sealed record DeleteActStepRemovalByIdRequest
{
    [RouteParam]
    public required int ActId { get; init; }

    [RouteParam]
    public required int RemovalId { get; init; }
}

public sealed class DeleteActStepRemovalByIdValidator : Validator<DeleteActStepRemovalByIdRequest>
{
    public DeleteActStepRemovalByIdValidator()
    {
        RuleFor(request => request.ActId).GreaterThan(0);
        RuleFor(request => request.RemovalId).GreaterThan(0);
    }
}
