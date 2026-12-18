using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Application.Authorization;
using Furria.Application.Clothing;
using Furria.Core.Clothing;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class GetClothingBatchById
    : Endpoint<GetClothingBatchByIdRequest, GetClothingBatchByIdResponse>
{
    private readonly ClothingBatchService _clothingBatchService;

    public GetClothingBatchById(ClothingBatchService clothingBatchService)
    {
        _clothingBatchService = clothingBatchService;
    }

    public override void Configure()
    {
        Get("manage/clothing/batches/{clothingBatchId}");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(GetClothingBatchByIdRequest req, CancellationToken ct)
    {
        var details = await _clothingBatchService.BatchAsync(req.ClothingBatchId, ct);
        if (details is null)
        {
            await Send.NotFoundAsync(ct);
            return;
        }

        await Send.OkAsync(ToResponse(details), cancellation: ct);
    }

    private static GetClothingBatchByIdResponse ToResponse(ClothingBatchDetails details)
    {
        var batch = details.Batch;
        return new()
        {
            ClothingBatchId = batch.ClothingBatchId,
            Title = batch.Title,
            OrderDeadline = batch.OrderDeadline,
            ExpectedDeliveryText = batch.ExpectedDeliveryText,
            State = batch.State,
            IsClosed = batch.IsClosed,
            OpenedAt = batch.OpenedAt,
            OrderedAt = batch.OrderedAt,
            ArrivedAt = batch.ArrivedAt,
            CancelledAt = batch.CancelledAt,
            LineCount = batch.LineCount,
            OpenDesignedLineCount = details.OpenDesignedLineCount,
            Articles =
            [
                .. details.Articles.Select(article => new ClothingBatchArticleDto
                {
                    ClothingArticleId = article.ClothingArticleId,
                    Name = article.Name,
                    IsArchived = article.IsArchived,
                }),
            ],
            Variants =
            [
                .. details.Variants.Select(variant => new ClothingBatchVariantDto
                {
                    ClothingVariantId = variant.ClothingVariantId,
                    ClothingArticleId = variant.ClothingArticleId,
                    ArticleName = variant.ArticleName,
                    ColourName = variant.ColourName,
                    ColourHex = variant.ColourHex,
                    Size = variant.Size,
                    IsActive = variant.IsActive,
                    LineCount = variant.LineCount,
                    OpenLineCount = variant.OpenLineCount,
                    StockQuantity = variant.StockQuantity,
                    Total = variant.Total,
                    ReceivedQuantity = variant.ReceivedQuantity,
                }),
            ],
        };
    }
}

public sealed record GetClothingBatchByIdRequest
{
    [RouteParam]
    public required int ClothingBatchId { get; init; }
}

public sealed class GetClothingBatchByIdValidator : Validator<GetClothingBatchByIdRequest>
{
    public GetClothingBatchByIdValidator()
    {
        RuleFor(request => request.ClothingBatchId).GreaterThan(0);
    }
}

public sealed record GetClothingBatchByIdResponse
{
    public required int ClothingBatchId { get; init; }

    public required string Title { get; init; }

    public required DateTimeOffset OrderDeadline { get; init; }

    public required string? ExpectedDeliveryText { get; init; }

    public required ClothingBatchState State { get; init; }

    public required bool IsClosed { get; init; }

    public required DateTimeOffset OpenedAt { get; init; }

    public required DateTimeOffset? OrderedAt { get; init; }

    public required DateTimeOffset? ArrivedAt { get; init; }

    public required DateTimeOffset? CancelledAt { get; init; }

    public required int LineCount { get; init; }

    public required int OpenDesignedLineCount { get; init; }

    public required IReadOnlyList<ClothingBatchArticleDto> Articles { get; init; }

    public required IReadOnlyList<ClothingBatchVariantDto> Variants { get; init; }
}

public sealed record ClothingBatchArticleDto
{
    public required int ClothingArticleId { get; init; }

    public required string Name { get; init; }

    public required bool IsArchived { get; init; }
}

public sealed record ClothingBatchVariantDto
{
    public required int ClothingVariantId { get; init; }

    public required int ClothingArticleId { get; init; }

    public required string ArticleName { get; init; }

    public required string ColourName { get; init; }

    public required string ColourHex { get; init; }

    public required string Size { get; init; }

    public required bool IsActive { get; init; }

    public required int LineCount { get; init; }

    public required int OpenLineCount { get; init; }

    public required int StockQuantity { get; init; }

    public required int Total { get; init; }

    public required int ReceivedQuantity { get; init; }
}
