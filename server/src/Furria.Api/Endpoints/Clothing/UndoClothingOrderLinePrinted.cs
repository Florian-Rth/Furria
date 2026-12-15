using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Authorization;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class UndoClothingOrderLinePrinted : Endpoint<UndoClothingOrderLinePrintedRequest>
{
    private readonly ClothingOrderService _clothingOrderService;

    public UndoClothingOrderLinePrinted(ClothingOrderService clothingOrderService)
    {
        _clothingOrderService = clothingOrderService;
    }

    public override void Configure()
    {
        Delete("manage/clothing/order-lines/{clothingOrderLineId}/printed");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(
        UndoClothingOrderLinePrintedRequest req,
        CancellationToken ct
    )
    {
        var result = await _clothingOrderService.UndoPrintedAsync(req.ClothingOrderLineId, ct);
        if (!result.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(result.Error, ct);
            return;
        }

        await Send.NoContentAsync(ct);
    }
}

public sealed record UndoClothingOrderLinePrintedRequest
{
    [RouteParam]
    public required int ClothingOrderLineId { get; init; }
}

public sealed class UndoClothingOrderLinePrintedValidator
    : Validator<UndoClothingOrderLinePrintedRequest>
{
    public UndoClothingOrderLinePrintedValidator()
    {
        RuleFor(request => request.ClothingOrderLineId).GreaterThan(0);
    }
}
