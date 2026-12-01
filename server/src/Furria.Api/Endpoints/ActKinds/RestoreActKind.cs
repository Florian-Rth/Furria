using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.RunningOrders;
using Furria.Infrastructure.RunningOrders;

namespace Furria.Api.Endpoints.ActKinds;

public sealed class RestoreActKind : Endpoint<RestoreActKindRequest>
{
    private readonly ActKindService _actKindService;

    public RestoreActKind(ActKindService actKindService)
    {
        _actKindService = actKindService;
    }

    public override void Configure()
    {
        Post("act-kinds/{actKindId}/restore");
        Definition.RequireAnyPermission(RunningOrderKeys.Planners);
    }

    public override async Task HandleAsync(RestoreActKindRequest req, CancellationToken ct)
    {
        var result = await _actKindService.RestoreAsync(req.ActKindId, ct);
        if (!result.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(result.Error, ct);
            return;
        }

        await Send.NoContentAsync(ct);
    }
}

public sealed record RestoreActKindRequest
{
    [RouteParam]
    public required int ActKindId { get; init; }
}

public sealed class RestoreActKindValidator : Validator<RestoreActKindRequest>
{
    public RestoreActKindValidator()
    {
        RuleFor(request => request.ActKindId).GreaterThan(0);
    }
}
