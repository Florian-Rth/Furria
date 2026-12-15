using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class GetMyClothingOrderById
    : Endpoint<GetMyClothingOrderByIdRequest, GetMyClothingOrderByIdResponse>
{
    private readonly ClothingOrderService _clothingOrderService;

    public GetMyClothingOrderById(ClothingOrderService clothingOrderService)
    {
        _clothingOrderService = clothingOrderService;
    }

    public override void Configure()
    {
        Get("clothing/orders/{clothingOrderId}");
        Definition.RequireAffiliation();
    }

    public override async Task HandleAsync(GetMyClothingOrderByIdRequest req, CancellationToken ct)
    {
        if (User.PersonId() is not { } personId)
        {
            await Send.UnauthorizedAsync(ct);
            return;
        }

        var order = await _clothingOrderService.OrderOfAsync(req.ClothingOrderId, personId, ct);
        if (order is null)
        {
            await Send.NotFoundAsync(ct);
            return;
        }

        await Send.OkAsync(
            new GetMyClothingOrderByIdResponse { Order = MyClothingOrderDto.From(order, personId) },
            cancellation: ct
        );
    }
}

public sealed record GetMyClothingOrderByIdRequest
{
    [RouteParam]
    public required int ClothingOrderId { get; init; }
}

public sealed class GetMyClothingOrderByIdValidator : Validator<GetMyClothingOrderByIdRequest>
{
    public GetMyClothingOrderByIdValidator()
    {
        RuleFor(request => request.ClothingOrderId).GreaterThan(0);
    }
}

public sealed record GetMyClothingOrderByIdResponse
{
    public required MyClothingOrderDto Order { get; init; }
}
