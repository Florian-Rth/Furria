using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Studio;
using Furria.Infrastructure.Studio;

namespace Furria.Api.Endpoints.Acts;

public sealed class PostActVideoPreference : Endpoint<PostActVideoPreferenceRequest>
{
    private readonly ActVideoService _videoService;

    public PostActVideoPreference(ActVideoService videoService)
    {
        _videoService = videoService;
    }

    public override void Configure()
    {
        Post("acts/{actId}/videos/{videoId}/preference");
    }

    public override async Task HandleAsync(PostActVideoPreferenceRequest req, CancellationToken ct)
    {
        var accountId = User.AccountId();
        if (accountId is null)
        {
            await Send.UnauthorizedAsync(ct);
            return;
        }

        var result = await _videoService.PreferAsync(
            accountId.Value,
            new ActVideoCommand { ActId = req.ActId, VideoId = req.VideoId },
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

public sealed record PostActVideoPreferenceRequest
{
    [RouteParam]
    public required int ActId { get; init; }

    [RouteParam]
    public required int VideoId { get; init; }
}

public sealed class PostActVideoPreferenceValidator : Validator<PostActVideoPreferenceRequest>
{
    public PostActVideoPreferenceValidator()
    {
        RuleFor(request => request.ActId).GreaterThan(0);
        RuleFor(request => request.VideoId).GreaterThan(0);
    }
}
