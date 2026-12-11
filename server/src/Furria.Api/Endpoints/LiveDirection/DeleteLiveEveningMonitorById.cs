using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Authorization;
using Furria.Infrastructure.LiveDirection;

namespace Furria.Api.Endpoints.LiveDirection;

public sealed class DeleteLiveEveningMonitorById : Endpoint<DeleteLiveEveningMonitorByIdRequest>
{
    private readonly LiveMonitorService _liveMonitorService;

    public DeleteLiveEveningMonitorById(LiveMonitorService liveMonitorService)
    {
        _liveMonitorService = liveMonitorService;
    }

    public override void Configure()
    {
        Delete("live-evenings/{liveEveningId}/monitors/{monitorId}");
        Definition.RequirePermission(FurriaPermissions.EventsLiveDirection);
    }

    public override async Task HandleAsync(
        DeleteLiveEveningMonitorByIdRequest req,
        CancellationToken ct
    )
    {
        var result = await _liveMonitorService.RemoveAsync(req.LiveEveningId, req.MonitorId, ct);
        if (!result.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(result.Error, ct);
            return;
        }

        await Send.NoContentAsync(ct);
    }
}

public sealed record DeleteLiveEveningMonitorByIdRequest
{
    [RouteParam]
    public required int LiveEveningId { get; init; }

    [RouteParam]
    public required int MonitorId { get; init; }
}

public sealed class DeleteLiveEveningMonitorByIdValidator
    : Validator<DeleteLiveEveningMonitorByIdRequest>
{
    public DeleteLiveEveningMonitorByIdValidator()
    {
        RuleFor(request => request.LiveEveningId).GreaterThan(0);
        RuleFor(request => request.MonitorId).GreaterThan(0);
    }
}
