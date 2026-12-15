using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Authorization;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class GetClothingBatchPlotFiles : Endpoint<GetClothingBatchPlotFilesRequest>
{
    private readonly ClothingPlotService _clothingPlotService;

    public GetClothingBatchPlotFiles(ClothingPlotService clothingPlotService)
    {
        _clothingPlotService = clothingPlotService;
    }

    public override void Configure()
    {
        Get("manage/clothing/batches/{clothingBatchId}/plot-files");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(
        GetClothingBatchPlotFilesRequest req,
        CancellationToken ct
    )
    {
        var result = await _clothingPlotService.BatchBundleAsync(req.ClothingBatchId, ct);
        if (!result.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(result.Error, ct);
            return;
        }

        await PlotZip.SendAsync(HttpContext.Response, result.Value, ct);
    }
}

public sealed record GetClothingBatchPlotFilesRequest
{
    [RouteParam]
    public required int ClothingBatchId { get; init; }
}

public sealed class GetClothingBatchPlotFilesValidator : Validator<GetClothingBatchPlotFilesRequest>
{
    public GetClothingBatchPlotFilesValidator()
    {
        RuleFor(request => request.ClothingBatchId).GreaterThan(0);
    }
}
