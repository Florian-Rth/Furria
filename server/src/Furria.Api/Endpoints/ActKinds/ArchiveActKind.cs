using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.RunningOrders;
using Furria.Infrastructure.RunningOrders;

namespace Furria.Api.Endpoints.ActKinds;

public sealed class ArchiveActKind : Endpoint<ArchiveActKindRequest>
{
    private readonly ActKindService _actKindService;

    public ArchiveActKind(ActKindService actKindService)
    {
        _actKindService = actKindService;
    }

    public override void Configure()
    {
        Post("act-kinds/{actKindId}/archive");
        Definition.RequireAnyPermission(RunningOrderKeys.Planners);
    }

    public override async Task HandleAsync(ArchiveActKindRequest req, CancellationToken ct)
    {
        var result = await _actKindService.ArchiveAsync(req.ActKindId, ct);
        if (!result.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(result.Error, ct);
            return;
        }

        await Send.NoContentAsync(ct);
    }
}

public sealed record ArchiveActKindRequest
{
    [RouteParam]
    public required int ActKindId { get; init; }
}

public sealed class ArchiveActKindValidator : Validator<ArchiveActKindRequest>
{
    public ArchiveActKindValidator()
    {
        RuleFor(request => request.ActKindId).GreaterThan(0);
    }
}
