using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Authorization;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class RestorePlotFoil : Endpoint<RestorePlotFoilRequest>
{
    private readonly PlotFoilService _plotFoilService;

    public RestorePlotFoil(PlotFoilService plotFoilService)
    {
        _plotFoilService = plotFoilService;
    }

    public override void Configure()
    {
        Post("manage/clothing/foils/{plotFoilId}/restore");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(RestorePlotFoilRequest req, CancellationToken ct)
    {
        var result = await _plotFoilService.RestoreAsync(req.PlotFoilId, ct);
        if (!result.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(result.Error, ct);
            return;
        }

        await Send.NoContentAsync(ct);
    }
}

public sealed record RestorePlotFoilRequest
{
    [RouteParam]
    public required int PlotFoilId { get; init; }
}

public sealed class RestorePlotFoilValidator : Validator<RestorePlotFoilRequest>
{
    public RestorePlotFoilValidator()
    {
        RuleFor(request => request.PlotFoilId).GreaterThan(0);
    }
}
