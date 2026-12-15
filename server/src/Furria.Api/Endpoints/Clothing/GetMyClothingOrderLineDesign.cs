using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class GetMyClothingOrderLineDesign
    : Endpoint<GetMyClothingOrderLineDesignRequest, GetMyClothingOrderLineDesignResponse>
{
    private readonly ClothingOrderService _clothingOrderService;

    public GetMyClothingOrderLineDesign(ClothingOrderService clothingOrderService)
    {
        _clothingOrderService = clothingOrderService;
    }

    public override void Configure()
    {
        Get("clothing/orders/{clothingOrderId}/lines/{clothingOrderLineId}/design");
        Definition.RequireAffiliation();
    }

    public override async Task HandleAsync(
        GetMyClothingOrderLineDesignRequest req,
        CancellationToken ct
    )
    {
        if (User.PersonId() is not { } personId)
        {
            await Send.UnauthorizedAsync(ct);
            return;
        }

        var design = await _clothingOrderService.LineDesignAsync(
            new()
            {
                ClothingOrderId = req.ClothingOrderId,
                ClothingOrderLineId = req.ClothingOrderLineId,
                OrdererPersonId = personId,
            },
            ct
        );
        if (design is null)
        {
            await Send.NotFoundAsync(ct);
            return;
        }

        await Send.OkAsync(
            new GetMyClothingOrderLineDesignResponse
            {
                Design = ClothingDesignDocumentDto.From(design),
            },
            cancellation: ct
        );
    }
}

public sealed record GetMyClothingOrderLineDesignRequest
{
    [RouteParam]
    public required int ClothingOrderId { get; init; }

    [RouteParam]
    public required int ClothingOrderLineId { get; init; }
}

public sealed class GetMyClothingOrderLineDesignValidator
    : Validator<GetMyClothingOrderLineDesignRequest>
{
    public GetMyClothingOrderLineDesignValidator()
    {
        RuleFor(request => request.ClothingOrderId).GreaterThan(0);
        RuleFor(request => request.ClothingOrderLineId).GreaterThan(0);
    }
}

public sealed record GetMyClothingOrderLineDesignResponse
{
    public required ClothingDesignDocumentDto Design { get; init; }
}
