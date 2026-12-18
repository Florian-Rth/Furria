using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Authorization;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class MarkClothingOrderLinePlotStarted
    : Endpoint<MarkClothingOrderLinePlotStartedRequest>
{
    private readonly ClothingOrderService _clothingOrderService;

    public MarkClothingOrderLinePlotStarted(ClothingOrderService clothingOrderService)
    {
        _clothingOrderService = clothingOrderService;
    }

    public override void Configure()
    {
        Post("manage/clothing/order-lines/{clothingOrderLineId}/plot-started");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(
        MarkClothingOrderLinePlotStartedRequest req,
        CancellationToken ct
    )
    {
        var result = await _clothingOrderService.MarkPlotStartedAsync(req.ClothingOrderLineId, ct);
        if (!result.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(result.Error, ct);
            return;
        }

        await Send.NoContentAsync(ct);
    }
}

public sealed record MarkClothingOrderLinePlotStartedRequest
{
    [RouteParam]
    public required int ClothingOrderLineId { get; init; }
}

public sealed class MarkClothingOrderLinePlotStartedValidator
    : Validator<MarkClothingOrderLinePlotStartedRequest>
{
    public MarkClothingOrderLinePlotStartedValidator()
    {
        RuleFor(request => request.ClothingOrderLineId).GreaterThan(0);
    }
}
