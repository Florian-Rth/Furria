using FastEndpoints;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Authorization;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class PostClothingBatch
    : Endpoint<PostClothingBatchRequest, PostClothingBatchResponse>
{
    private readonly ClothingBatchService _clothingBatchService;

    public PostClothingBatch(ClothingBatchService clothingBatchService)
    {
        _clothingBatchService = clothingBatchService;
    }

    public override void Configure()
    {
        Post("manage/clothing/batches");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(PostClothingBatchRequest req, CancellationToken ct)
    {
        var result = await _clothingBatchService.OpenAsync(
            ClothingBatchRules.ToCommand(PostClothingBatchValidator.FieldsOf(req)),
            ct
        );
        if (!result.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(result.Error, ct);
            return;
        }

        await Send.OkAsync(
            new PostClothingBatchResponse { ClothingBatchId = result.Value },
            cancellation: ct
        );
    }
}

public sealed record PostClothingBatchRequest
{
    public required string Title { get; init; }

    public required DateTimeOffset OrderDeadline { get; init; }

    public required string? ExpectedDeliveryText { get; init; }

    public required IReadOnlyList<int> ClothingArticleIds { get; init; }

    public required IReadOnlyList<ClothingBatchQuantityDto> StockQuantities { get; init; }
}

public sealed class PostClothingBatchValidator : Validator<PostClothingBatchRequest>
{
    public PostClothingBatchValidator()
    {
        this.BatchData(FieldsOf);
    }

    internal static ClothingBatchFields FieldsOf(PostClothingBatchRequest request) =>
        new(
            request.Title,
            request.OrderDeadline,
            request.ExpectedDeliveryText,
            request.ClothingArticleIds,
            request.StockQuantities
        );
}

public sealed record PostClothingBatchResponse
{
    public required int ClothingBatchId { get; init; }
}
