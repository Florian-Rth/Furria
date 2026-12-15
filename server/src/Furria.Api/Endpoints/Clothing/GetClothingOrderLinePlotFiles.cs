using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Authorization;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class GetClothingOrderLinePlotFiles : Endpoint<GetClothingOrderLinePlotFilesRequest>
{
    private readonly ClothingPlotService _clothingPlotService;

    public GetClothingOrderLinePlotFiles(ClothingPlotService clothingPlotService)
    {
        _clothingPlotService = clothingPlotService;
    }

    public override void Configure()
    {
        Get("manage/clothing/order-lines/{clothingOrderLineId}/plot-files");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(
        GetClothingOrderLinePlotFilesRequest req,
        CancellationToken ct
    )
    {
        var result = await _clothingPlotService.LineBundleAsync(req.ClothingOrderLineId, ct);
        if (!result.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(result.Error, ct);
            return;
        }

        await PlotZip.SendAsync(HttpContext.Response, result.Value, ct);
    }
}

public sealed record GetClothingOrderLinePlotFilesRequest
{
    [RouteParam]
    public required int ClothingOrderLineId { get; init; }
}

public sealed class GetClothingOrderLinePlotFilesValidator
    : Validator<GetClothingOrderLinePlotFilesRequest>
{
    public GetClothingOrderLinePlotFilesValidator()
    {
        RuleFor(request => request.ClothingOrderLineId).GreaterThan(0);
    }
}
