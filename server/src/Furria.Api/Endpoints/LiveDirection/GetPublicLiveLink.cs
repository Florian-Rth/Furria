using FastEndpoints;
using Furria.Application.LiveDirection;
using Furria.Infrastructure.LiveDirection;

namespace Furria.Api.Endpoints.LiveDirection;

public sealed class GetPublicLiveLink : EndpointWithoutRequest<GetPublicLiveLinkResponse>
{
    private readonly LiveLinkService _liveLinkService;

    public GetPublicLiveLink(LiveLinkService liveLinkService)
    {
        _liveLinkService = liveLinkService;
    }

    public override void Configure()
    {
        Get("public/live-link");
        AllowAnonymous();
    }

    public override async Task HandleAsync(CancellationToken ct)
    {
        var link = await _liveLinkService.ResolveAsync(ct);
        HttpContext.Response.Headers.CacheControl = "no-store";

        await Send.OkAsync(
            new GetPublicLiveLinkResponse { Target = link.Target, EventPath = link.EventPath },
            cancellation: ct
        );
    }
}

public sealed record GetPublicLiveLinkResponse
{
    public required LiveLinkTarget Target { get; init; }

    public required string? EventPath { get; init; }
}
