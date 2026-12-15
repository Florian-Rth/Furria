using FastEndpoints;
using Furria.Api.Authorization;
using Furria.Application.Authorization;
using Furria.Application.Clothing;
using Furria.Core.Clothing;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class GetClothingBatches : EndpointWithoutRequest<GetClothingBatchesResponse>
{
    private readonly ClothingBatchService _clothingBatchService;

    public GetClothingBatches(ClothingBatchService clothingBatchService)
    {
        _clothingBatchService = clothingBatchService;
    }

    public override void Configure()
    {
        Get("manage/clothing/batches");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(CancellationToken ct)
    {
        var batches = await _clothingBatchService.BatchesAsync(ct);
        await Send.OkAsync(
            new GetClothingBatchesResponse
            {
                Open = batches.Open is { } open ? ToDto(open) : null,
                History = [.. batches.History.Select(ToDto)],
            },
            cancellation: ct
        );
    }

    private static ClothingBatchSummaryDto ToDto(ClothingBatchSummary batch) =>
        new()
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
            ArticleCount = batch.ArticleCount,
            LineCount = batch.LineCount,
        };
}

public sealed record GetClothingBatchesResponse
{
    public required ClothingBatchSummaryDto? Open { get; init; }

    public required IReadOnlyList<ClothingBatchSummaryDto> History { get; init; }
}

public sealed record ClothingBatchSummaryDto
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

    public required int ArticleCount { get; init; }

    public required int LineCount { get; init; }
}
