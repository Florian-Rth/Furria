using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Authorization;
using Furria.Application.Clothing;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class CancelClothingOrderLine : Endpoint<CancelClothingOrderLineRequest>
{
    private readonly ClothingOrderService _clothingOrderService;

    public CancelClothingOrderLine(ClothingOrderService clothingOrderService)
    {
        _clothingOrderService = clothingOrderService;
    }

    public override void Configure()
    {
        Post("manage/clothing/order-lines/{clothingOrderLineId}/cancel");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(CancelClothingOrderLineRequest req, CancellationToken ct)
    {
        var result = await _clothingOrderService.CancelLineAsync(
            new ClothingLineCancelCommand
            {
                ClothingOrderLineId = req.ClothingOrderLineId,
                CancelledByPersonId = User.PersonId(),
            },
            ct
        );
        if (!result.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(result.Error, ct);
            return;
        }

        await Send.NoContentAsync(ct);
    }
}

public sealed record CancelClothingOrderLineRequest
{
    [RouteParam]
    public required int ClothingOrderLineId { get; init; }
}

public sealed class CancelClothingOrderLineValidator : Validator<CancelClothingOrderLineRequest>
{
    public CancelClothingOrderLineValidator()
    {
        RuleFor(request => request.ClothingOrderLineId).GreaterThan(0);
    }
}
