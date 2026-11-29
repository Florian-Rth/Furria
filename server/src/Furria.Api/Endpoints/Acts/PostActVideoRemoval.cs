using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Studio;
using Furria.Infrastructure.Studio;

namespace Furria.Api.Endpoints.Acts;

public sealed class PostActVideoRemoval
    : Endpoint<PostActVideoRemovalRequest, PostActVideoRemovalResponse>
{
    private readonly ActVideoRemovalService _removalService;

    public PostActVideoRemoval(ActVideoRemovalService removalService)
    {
        _removalService = removalService;
    }

    public override void Configure()
    {
        Post("acts/{actId}/video-removals");
    }

    public override async Task HandleAsync(PostActVideoRemovalRequest req, CancellationToken ct)
    {
        var accountId = User.AccountId();
        if (accountId is null)
        {
            await Send.UnauthorizedAsync(ct);
            return;
        }

        var result = await _removalService.RemoveAsync(
            accountId.Value,
            new RemoveActVideoCommand { ActId = req.ActId, VideoId = req.VideoId },
            ct
        );
        if (!result.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(result.Error, ct);
            return;
        }

        await Send.OkAsync(
            new PostActVideoRemovalResponse { RemovalId = result.Value },
            cancellation: ct
        );
    }
}

public sealed record PostActVideoRemovalRequest
{
    [RouteParam]
    public required int ActId { get; init; }

    public required int VideoId { get; init; }
}

public sealed record PostActVideoRemovalResponse
{
    public required int RemovalId { get; init; }
}

public sealed class PostActVideoRemovalValidator : Validator<PostActVideoRemovalRequest>
{
    public PostActVideoRemovalValidator()
    {
        RuleFor(request => request.ActId).GreaterThan(0);
        RuleFor(request => request.VideoId).GreaterThan(0);
    }
}
