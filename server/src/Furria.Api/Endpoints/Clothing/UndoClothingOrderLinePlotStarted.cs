using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Authorization;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class UndoClothingOrderLinePlotStarted
    : Endpoint<UndoClothingOrderLinePlotStartedRequest>
{
    private readonly ClothingOrderService _clothingOrderService;

    public UndoClothingOrderLinePlotStarted(ClothingOrderService clothingOrderService)
    {
        _clothingOrderService = clothingOrderService;
    }

    public override void Configure()
    {
        Delete("manage/clothing/order-lines/{clothingOrderLineId}/plot-started");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(
        UndoClothingOrderLinePlotStartedRequest req,
        CancellationToken ct
    )
    {
        var result = await _clothingOrderService.UndoPlotStartedAsync(req.ClothingOrderLineId, ct);
        if (!result.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(result.Error, ct);
            return;
        }

        await Send.NoContentAsync(ct);
    }
}

public sealed record UndoClothingOrderLinePlotStartedRequest
{
    [RouteParam]
    public required int ClothingOrderLineId { get; init; }
}

public sealed class UndoClothingOrderLinePlotStartedValidator
    : Validator<UndoClothingOrderLinePlotStartedRequest>
{
    public UndoClothingOrderLinePlotStartedValidator()
    {
        RuleFor(request => request.ClothingOrderLineId).GreaterThan(0);
    }
}
