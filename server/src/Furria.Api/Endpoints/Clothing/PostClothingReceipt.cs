using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Authorization;
using Furria.Application.Clothing;
using Furria.Core.Clothing;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class PostClothingReceipt : Endpoint<PostClothingReceiptRequest>
{
    private readonly ClothingStockService _clothingStockService;

    public PostClothingReceipt(ClothingStockService clothingStockService)
    {
        _clothingStockService = clothingStockService;
    }

    public override void Configure()
    {
        Post("manage/clothing/variants/{clothingVariantId}/receipts");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(PostClothingReceiptRequest req, CancellationToken ct)
    {
        var result = await _clothingStockService.ReceiveAsync(
            new ClothingStockCommand
            {
                ClothingVariantId = req.ClothingVariantId,
                Quantity = req.Quantity,
                ByPersonId = User.PersonId(),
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

public sealed record PostClothingReceiptRequest
{
    [RouteParam]
    public required int ClothingVariantId { get; init; }

    public required int Quantity { get; init; }
}

public sealed class PostClothingReceiptValidator : Validator<PostClothingReceiptRequest>
{
    private static readonly string QuantityMessage =
        $"Ein Wareneingang hat 1 bis {ClothingStockMovement.MaxQuantity} Stück.";

    public PostClothingReceiptValidator()
    {
        RuleFor(request => request.ClothingVariantId).GreaterThan(0);
        RuleFor(request => request.Quantity)
            .InclusiveBetween(1, ClothingStockMovement.MaxQuantity)
            .WithMessage(QuantityMessage);
    }
}
