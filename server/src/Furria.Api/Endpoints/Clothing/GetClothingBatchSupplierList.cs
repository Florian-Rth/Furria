using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Application.Authorization;
using Furria.Application.Clothing;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class GetClothingBatchSupplierList
    : Endpoint<GetClothingBatchSupplierListRequest, GetClothingBatchSupplierListResponse>
{
    private readonly ClothingBatchService _clothingBatchService;

    public GetClothingBatchSupplierList(ClothingBatchService clothingBatchService)
    {
        _clothingBatchService = clothingBatchService;
    }

    public override void Configure()
    {
        Get("manage/clothing/batches/{clothingBatchId}/supplier-list");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(
        GetClothingBatchSupplierListRequest req,
        CancellationToken ct
    )
    {
        var list = await _clothingBatchService.SupplierListAsync(req.ClothingBatchId, ct);
        if (list is null)
        {
            await Send.NotFoundAsync(ct);
            return;
        }

        await Send.OkAsync(
            new GetClothingBatchSupplierListResponse
            {
                ClothingBatchId = list.ClothingBatchId,
                Title = list.Title,
                OrderDeadline = list.OrderDeadline,
                Rows = [.. list.Rows.Select(ToDto)],
                Total = list.Total,
            },
            cancellation: ct
        );
    }

    private static ClothingSupplierRowDto ToDto(ClothingBatchVariantSummary row) =>
        new()
        {
            ClothingVariantId = row.ClothingVariantId,
            ClothingArticleId = row.ClothingArticleId,
            ArticleName = row.ArticleName,
            ColourName = row.ColourName,
            ColourHex = row.ColourHex,
            Size = row.Size,
            LineCount = row.LineCount,
            StockQuantity = row.StockQuantity,
            Total = row.Total,
        };
}

public sealed record GetClothingBatchSupplierListRequest
{
    [RouteParam]
    public required int ClothingBatchId { get; init; }
}

public sealed class GetClothingBatchSupplierListValidator
    : Validator<GetClothingBatchSupplierListRequest>
{
    public GetClothingBatchSupplierListValidator()
    {
        RuleFor(request => request.ClothingBatchId).GreaterThan(0);
    }
}

public sealed record GetClothingBatchSupplierListResponse
{
    public required int ClothingBatchId { get; init; }

    public required string Title { get; init; }

    public required DateTimeOffset OrderDeadline { get; init; }

    public required IReadOnlyList<ClothingSupplierRowDto> Rows { get; init; }

    public required int Total { get; init; }
}

public sealed record ClothingSupplierRowDto
{
    public required int ClothingVariantId { get; init; }

    public required int ClothingArticleId { get; init; }

    public required string ArticleName { get; init; }

    public required string ColourName { get; init; }

    public required string ColourHex { get; init; }

    public required string Size { get; init; }

    public required int LineCount { get; init; }

    public required int StockQuantity { get; init; }

    public required int Total { get; init; }
}
