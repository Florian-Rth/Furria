using FastEndpoints;
using Furria.Api.Authorization;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class GetMyClothingOrders : EndpointWithoutRequest<GetMyClothingOrdersResponse>
{
    private readonly ClothingOrderService _clothingOrderService;

    public GetMyClothingOrders(ClothingOrderService clothingOrderService)
    {
        _clothingOrderService = clothingOrderService;
    }

    public override void Configure()
    {
        Get("clothing/orders");
        Definition.RequireAffiliation();
    }

    public override async Task HandleAsync(CancellationToken ct)
    {
        if (User.PersonId() is not { } personId)
        {
            await Send.UnauthorizedAsync(ct);
            return;
        }

        var orders = await _clothingOrderService.OrdersOfAsync(personId, ct);
        await Send.OkAsync(
            new GetMyClothingOrdersResponse
            {
                Orders = [.. orders.Select(order => MyClothingOrderDto.From(order, personId))],
            },
            cancellation: ct
        );
    }
}

public sealed record GetMyClothingOrdersResponse
{
    public required IReadOnlyList<MyClothingOrderDto> Orders { get; init; }
}
