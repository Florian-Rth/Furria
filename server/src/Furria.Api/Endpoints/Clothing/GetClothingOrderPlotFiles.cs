using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Authorization;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class GetClothingOrderPlotFiles : Endpoint<GetClothingOrderPlotFilesRequest>
{
    private readonly ClothingPlotService _clothingPlotService;

    public GetClothingOrderPlotFiles(ClothingPlotService clothingPlotService)
    {
        _clothingPlotService = clothingPlotService;
    }

    public override void Configure()
    {
        Get("manage/clothing/orders/{clothingOrderId}/plot-files");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(
        GetClothingOrderPlotFilesRequest req,
        CancellationToken ct
    )
    {
        var result = await _clothingPlotService.OrderBundleAsync(req.ClothingOrderId, ct);
        if (!result.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(result.Error, ct);
            return;
        }

        await PlotZip.SendAsync(HttpContext.Response, result.Value, ct);
    }
}

public sealed record GetClothingOrderPlotFilesRequest
{
    [RouteParam]
    public required int ClothingOrderId { get; init; }
}

public sealed class GetClothingOrderPlotFilesValidator : Validator<GetClothingOrderPlotFilesRequest>
{
    public GetClothingOrderPlotFilesValidator()
    {
        RuleFor(request => request.ClothingOrderId).GreaterThan(0);
    }
}
