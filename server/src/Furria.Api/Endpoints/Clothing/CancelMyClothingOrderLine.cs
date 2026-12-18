using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class CancelMyClothingOrderLine : Endpoint<CancelMyClothingOrderLineRequest>
{
    private readonly ClothingOrderService _clothingOrderService;

    public CancelMyClothingOrderLine(ClothingOrderService clothingOrderService)
    {
        _clothingOrderService = clothingOrderService;
    }

    public override void Configure()
    {
        Post("clothing/order-lines/{clothingOrderLineId}/cancel");
        Definition.RequireAffiliation();
    }

    public override async Task HandleAsync(
        CancelMyClothingOrderLineRequest req,
        CancellationToken ct
    )
    {
        if (User.PersonId() is not { } personId)
        {
            await Send.UnauthorizedAsync(ct);
            return;
        }

        var result = await _clothingOrderService.CancelOwnLineAsync(
            req.ClothingOrderLineId,
            personId,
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

public sealed record CancelMyClothingOrderLineRequest
{
    [RouteParam]
    public required int ClothingOrderLineId { get; init; }
}

public sealed class CancelMyClothingOrderLineValidator : Validator<CancelMyClothingOrderLineRequest>
{
    public CancelMyClothingOrderLineValidator()
    {
        RuleFor(request => request.ClothingOrderLineId).GreaterThan(0);
    }
}
