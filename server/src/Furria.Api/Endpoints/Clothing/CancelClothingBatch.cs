using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Authorization;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class CancelClothingBatch : Endpoint<CancelClothingBatchRequest>
{
    private readonly ClothingBatchService _clothingBatchService;

    public CancelClothingBatch(ClothingBatchService clothingBatchService)
    {
        _clothingBatchService = clothingBatchService;
    }

    public override void Configure()
    {
        Post("manage/clothing/batches/{clothingBatchId}/cancel");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(CancelClothingBatchRequest req, CancellationToken ct)
    {
        var result = await _clothingBatchService.CancelAsync(req.ClothingBatchId, ct);
        if (!result.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(result.Error, ct);
            return;
        }

        await Send.NoContentAsync(ct);
    }
}

public sealed record CancelClothingBatchRequest
{
    [RouteParam]
    public required int ClothingBatchId { get; init; }
}

public sealed class CancelClothingBatchValidator : Validator<CancelClothingBatchRequest>
{
    public CancelClothingBatchValidator()
    {
        RuleFor(request => request.ClothingBatchId).GreaterThan(0);
    }
}
