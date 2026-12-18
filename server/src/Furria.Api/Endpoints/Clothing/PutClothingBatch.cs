using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Authorization;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class PutClothingBatch : Endpoint<PutClothingBatchRequest>
{
    private readonly ClothingBatchService _clothingBatchService;

    public PutClothingBatch(ClothingBatchService clothingBatchService)
    {
        _clothingBatchService = clothingBatchService;
    }

    public override void Configure()
    {
        Put("manage/clothing/batches/{clothingBatchId}");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(PutClothingBatchRequest req, CancellationToken ct)
    {
        var result = await _clothingBatchService.EditAsync(
            req.ClothingBatchId,
            ClothingBatchRules.ToCommand(PutClothingBatchValidator.FieldsOf(req)),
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

public sealed record PutClothingBatchRequest
{
    [RouteParam]
    public required int ClothingBatchId { get; init; }

    public required string Title { get; init; }

    public required DateTimeOffset OrderDeadline { get; init; }

    public required string? ExpectedDeliveryText { get; init; }

    public required IReadOnlyList<int> ClothingArticleIds { get; init; }

    public required IReadOnlyList<ClothingBatchQuantityDto> StockQuantities { get; init; }
}

public sealed class PutClothingBatchValidator : Validator<PutClothingBatchRequest>
{
    public PutClothingBatchValidator()
    {
        RuleFor(request => request.ClothingBatchId).GreaterThan(0);
        this.BatchData(FieldsOf);
    }

    internal static ClothingBatchFields FieldsOf(PutClothingBatchRequest request) =>
        new(
            request.Title,
            request.OrderDeadline,
            request.ExpectedDeliveryText,
            request.ClothingArticleIds,
            request.StockQuantities
        );
}
