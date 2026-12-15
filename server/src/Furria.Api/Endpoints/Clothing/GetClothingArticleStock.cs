using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Application.Authorization;
using Furria.Application.Clothing;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class GetClothingArticleStock
    : Endpoint<GetClothingArticleStockRequest, GetClothingArticleStockResponse>
{
    private readonly ClothingStockService _clothingStockService;

    public GetClothingArticleStock(ClothingStockService clothingStockService)
    {
        _clothingStockService = clothingStockService;
    }

    public override void Configure()
    {
        Get("manage/clothing/articles/{clothingArticleId}/stock");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(GetClothingArticleStockRequest req, CancellationToken ct)
    {
        var stock = await _clothingStockService.ArticleStockAsync(req.ClothingArticleId, ct);
        if (stock is null)
        {
            await Send.NotFoundAsync(ct);
            return;
        }

        await Send.OkAsync(
            new GetClothingArticleStockResponse
            {
                ClothingArticleId = stock.ClothingArticleId,
                Name = stock.Name,
                Variants = [.. stock.Variants.Select(ToDto)],
            },
            cancellation: ct
        );
    }

    private static ClothingVariantStockDto ToDto(ClothingVariantStockSummary variant) =>
        new()
        {
            ClothingVariantId = variant.ClothingVariantId,
            ColourName = variant.ColourName,
            ColourHex = variant.ColourHex,
            Size = variant.Size,
            IsActive = variant.IsActive,
            OnHand = variant.OnHand,
            Reserved = variant.Reserved,
            Free = variant.Free,
            Waiting = variant.Waiting,
            InBatch = variant.InBatch,
        };
}

public sealed record GetClothingArticleStockRequest
{
    [RouteParam]
    public required int ClothingArticleId { get; init; }
}

public sealed class GetClothingArticleStockValidator : Validator<GetClothingArticleStockRequest>
{
    public GetClothingArticleStockValidator()
    {
        RuleFor(request => request.ClothingArticleId).GreaterThan(0);
    }
}

public sealed record GetClothingArticleStockResponse
{
    public required int ClothingArticleId { get; init; }

    public required string Name { get; init; }

    public required IReadOnlyList<ClothingVariantStockDto> Variants { get; init; }
}

public sealed record ClothingVariantStockDto
{
    public required int ClothingVariantId { get; init; }

    public required string ColourName { get; init; }

    public required string ColourHex { get; init; }

    public required string Size { get; init; }

    public required bool IsActive { get; init; }

    public required int OnHand { get; init; }

    public required int Reserved { get; init; }

    public required int Free { get; init; }

    public required int Waiting { get; init; }

    public required int InBatch { get; init; }
}
