using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Authorization;
using Furria.Application.Clothing;
using Furria.Core.Clothing;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class PostClothingWriteOff : Endpoint<PostClothingWriteOffRequest>
{
    private readonly ClothingStockService _clothingStockService;

    public PostClothingWriteOff(ClothingStockService clothingStockService)
    {
        _clothingStockService = clothingStockService;
    }

    public override void Configure()
    {
        Post("manage/clothing/variants/{clothingVariantId}/write-offs");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(PostClothingWriteOffRequest req, CancellationToken ct)
    {
        var result = await _clothingStockService.WriteOffAsync(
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

public sealed record PostClothingWriteOffRequest
{
    [RouteParam]
    public required int ClothingVariantId { get; init; }

    public required int Quantity { get; init; }
}

public sealed class PostClothingWriteOffValidator : Validator<PostClothingWriteOffRequest>
{
    private static readonly string QuantityMessage =
        $"Du musterst 1 bis {ClothingStockMovement.MaxQuantity} Stück aus.";

    public PostClothingWriteOffValidator()
    {
        RuleFor(request => request.ClothingVariantId).GreaterThan(0);
        RuleFor(request => request.Quantity)
            .InclusiveBetween(1, ClothingStockMovement.MaxQuantity)
            .WithMessage(QuantityMessage);
    }
}
