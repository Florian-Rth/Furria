using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Authorization;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class MarkClothingOrderLinePrinted : Endpoint<MarkClothingOrderLinePrintedRequest>
{
    private readonly ClothingOrderService _clothingOrderService;

    public MarkClothingOrderLinePrinted(ClothingOrderService clothingOrderService)
    {
        _clothingOrderService = clothingOrderService;
    }

    public override void Configure()
    {
        Post("manage/clothing/order-lines/{clothingOrderLineId}/printed");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(
        MarkClothingOrderLinePrintedRequest req,
        CancellationToken ct
    )
    {
        var result = await _clothingOrderService.MarkPrintedAsync(req.ClothingOrderLineId, ct);
        if (!result.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(result.Error, ct);
            return;
        }

        await Send.NoContentAsync(ct);
    }
}

public sealed record MarkClothingOrderLinePrintedRequest
{
    [RouteParam]
    public required int ClothingOrderLineId { get; init; }
}

public sealed class MarkClothingOrderLinePrintedValidator
    : Validator<MarkClothingOrderLinePrintedRequest>
{
    public MarkClothingOrderLinePrintedValidator()
    {
        RuleFor(request => request.ClothingOrderLineId).GreaterThan(0);
    }
}
