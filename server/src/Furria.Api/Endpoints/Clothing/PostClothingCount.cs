using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Authorization;
using Furria.Application.Clothing;
using Furria.Core.Clothing;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class PostClothingCount : Endpoint<PostClothingCountRequest>
{
    private readonly ClothingStockService _clothingStockService;

    public PostClothingCount(ClothingStockService clothingStockService)
    {
        _clothingStockService = clothingStockService;
    }

    public override void Configure()
    {
        Post("manage/clothing/variants/{clothingVariantId}/counts");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(PostClothingCountRequest req, CancellationToken ct)
    {
        var result = await _clothingStockService.CountAsync(
            new ClothingCountCommand
            {
                ClothingVariantId = req.ClothingVariantId,
                Counted = req.Counted,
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

public sealed record PostClothingCountRequest
{
    [RouteParam]
    public required int ClothingVariantId { get; init; }

    public required int Counted { get; init; }
}

public sealed class PostClothingCountValidator : Validator<PostClothingCountRequest>
{
    private static readonly string CountedMessage =
        $"Der gezählte Bestand liegt zwischen 0 und {ClothingStockMovement.MaxCounted} Stück.";

    public PostClothingCountValidator()
    {
        RuleFor(request => request.ClothingVariantId).GreaterThan(0);
        RuleFor(request => request.Counted)
            .InclusiveBetween(0, ClothingStockMovement.MaxCounted)
            .WithMessage(CountedMessage);
    }
}
