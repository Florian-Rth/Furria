using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Application.Authorization;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class GetManagedClothingOrderById
    : Endpoint<GetManagedClothingOrderByIdRequest, GetManagedClothingOrderByIdResponse>
{
    private readonly ClothingOrderService _clothingOrderService;

    public GetManagedClothingOrderById(ClothingOrderService clothingOrderService)
    {
        _clothingOrderService = clothingOrderService;
    }

    public override void Configure()
    {
        Get("manage/clothing/orders/{clothingOrderId}");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(
        GetManagedClothingOrderByIdRequest req,
        CancellationToken ct
    )
    {
        var order = await _clothingOrderService.ManagedOrderAsync(req.ClothingOrderId, ct);
        if (order is null)
        {
            await Send.NotFoundAsync(ct);
            return;
        }

        await Send.OkAsync(
            new GetManagedClothingOrderByIdResponse { Order = ManagedClothingOrderDto.From(order) },
            cancellation: ct
        );
    }
}

public sealed record GetManagedClothingOrderByIdRequest
{
    [RouteParam]
    public required int ClothingOrderId { get; init; }
}

public sealed class GetManagedClothingOrderByIdValidator
    : Validator<GetManagedClothingOrderByIdRequest>
{
    public GetManagedClothingOrderByIdValidator()
    {
        RuleFor(request => request.ClothingOrderId).GreaterThan(0);
    }
}

public sealed record GetManagedClothingOrderByIdResponse
{
    public required ManagedClothingOrderDto Order { get; init; }
}
