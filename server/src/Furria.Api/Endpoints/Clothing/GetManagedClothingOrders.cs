using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Application.Authorization;
using Furria.Core.Clothing;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class GetManagedClothingOrders
    : Endpoint<GetManagedClothingOrdersRequest, GetManagedClothingOrdersResponse>
{
    private readonly ClothingOrderService _clothingOrderService;

    public GetManagedClothingOrders(ClothingOrderService clothingOrderService)
    {
        _clothingOrderService = clothingOrderService;
    }

    public override void Configure()
    {
        Get("manage/clothing/orders");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(
        GetManagedClothingOrdersRequest req,
        CancellationToken ct
    )
    {
        var orders = await _clothingOrderService.ManagedOrdersAsync(req.Filter, ct);
        await Send.OkAsync(
            new GetManagedClothingOrdersResponse
            {
                Orders = [.. orders.Select(ManagedClothingOrderDto.From)],
            },
            cancellation: ct
        );
    }
}

public sealed record GetManagedClothingOrdersRequest
{
    [QueryParam]
    public ClothingOrderFilter Filter { get; init; } = ClothingOrderFilter.Open;
}

public sealed class GetManagedClothingOrdersValidator : Validator<GetManagedClothingOrdersRequest>
{
    public GetManagedClothingOrdersValidator()
    {
        RuleFor(request => request.Filter).IsInEnum();
    }
}

public sealed record GetManagedClothingOrdersResponse
{
    public required IReadOnlyList<ManagedClothingOrderDto> Orders { get; init; }
}
