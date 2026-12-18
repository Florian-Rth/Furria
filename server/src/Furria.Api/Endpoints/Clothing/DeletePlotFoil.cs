using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Authorization;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class DeletePlotFoil : Endpoint<DeletePlotFoilRequest>
{
    private readonly PlotFoilService _plotFoilService;

    public DeletePlotFoil(PlotFoilService plotFoilService)
    {
        _plotFoilService = plotFoilService;
    }

    public override void Configure()
    {
        Delete("manage/clothing/foils/{plotFoilId}");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(DeletePlotFoilRequest req, CancellationToken ct)
    {
        var result = await _plotFoilService.RemoveAsync(req.PlotFoilId, ct);
        if (!result.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(result.Error, ct);
            return;
        }

        await Send.NoContentAsync(ct);
    }
}

public sealed record DeletePlotFoilRequest
{
    [RouteParam]
    public required int PlotFoilId { get; init; }
}

public sealed class DeletePlotFoilValidator : Validator<DeletePlotFoilRequest>
{
    public DeletePlotFoilValidator()
    {
        RuleFor(request => request.PlotFoilId).GreaterThan(0);
    }
}
