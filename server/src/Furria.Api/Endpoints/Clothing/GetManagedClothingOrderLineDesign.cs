using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Application.Authorization;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class GetManagedClothingOrderLineDesign
    : Endpoint<GetManagedClothingOrderLineDesignRequest, GetManagedClothingOrderLineDesignResponse>
{
    private readonly ClothingOrderService _clothingOrderService;

    public GetManagedClothingOrderLineDesign(ClothingOrderService clothingOrderService)
    {
        _clothingOrderService = clothingOrderService;
    }

    public override void Configure()
    {
        Get("manage/clothing/orders/{clothingOrderId}/lines/{clothingOrderLineId}/design");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(
        GetManagedClothingOrderLineDesignRequest req,
        CancellationToken ct
    )
    {
        var design = await _clothingOrderService.LineDesignAsync(
            new()
            {
                ClothingOrderId = req.ClothingOrderId,
                ClothingOrderLineId = req.ClothingOrderLineId,
                OrdererPersonId = null,
            },
            ct
        );
        if (design is null)
        {
            await Send.NotFoundAsync(ct);
            return;
        }

        await Send.OkAsync(
            new GetManagedClothingOrderLineDesignResponse
            {
                Design = ClothingDesignDocumentDto.From(design),
            },
            cancellation: ct
        );
    }
}

public sealed record GetManagedClothingOrderLineDesignRequest
{
    [RouteParam]
    public required int ClothingOrderId { get; init; }

    [RouteParam]
    public required int ClothingOrderLineId { get; init; }
}

public sealed class GetManagedClothingOrderLineDesignValidator
    : Validator<GetManagedClothingOrderLineDesignRequest>
{
    public GetManagedClothingOrderLineDesignValidator()
    {
        RuleFor(request => request.ClothingOrderId).GreaterThan(0);
        RuleFor(request => request.ClothingOrderLineId).GreaterThan(0);
    }
}

public sealed record GetManagedClothingOrderLineDesignResponse
{
    public required ClothingDesignDocumentDto Design { get; init; }
}
