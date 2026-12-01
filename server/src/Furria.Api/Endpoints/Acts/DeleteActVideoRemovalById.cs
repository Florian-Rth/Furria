using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Studio;
using Furria.Infrastructure.Studio;

namespace Furria.Api.Endpoints.Acts;

public sealed class DeleteActVideoRemovalById : Endpoint<DeleteActVideoRemovalByIdRequest>
{
    private readonly ActVideoRemovalService _removalService;

    public DeleteActVideoRemovalById(ActVideoRemovalService removalService)
    {
        _removalService = removalService;
    }

    public override void Configure()
    {
        Delete("acts/{actId}/video-removals/{removalId}");
    }

    public override async Task HandleAsync(
        DeleteActVideoRemovalByIdRequest req,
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
            new UndoActVideoRemovalCommand { ActId = req.ActId, RemovalId = req.RemovalId },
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

public sealed record DeleteActVideoRemovalByIdRequest
{
    [RouteParam]
    public required int ActId { get; init; }

    [RouteParam]
    public required int RemovalId { get; init; }
}

public sealed class DeleteActVideoRemovalByIdValidator : Validator<DeleteActVideoRemovalByIdRequest>
{
    public DeleteActVideoRemovalByIdValidator()
    {
        RuleFor(request => request.ActId).GreaterThan(0);
        RuleFor(request => request.RemovalId).GreaterThan(0);
    }
}
