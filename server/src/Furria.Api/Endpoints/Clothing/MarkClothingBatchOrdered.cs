using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Authorization;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class MarkClothingBatchOrdered : Endpoint<MarkClothingBatchOrderedRequest>
{
    private readonly ClothingBatchService _clothingBatchService;

    public MarkClothingBatchOrdered(ClothingBatchService clothingBatchService)
    {
        _clothingBatchService = clothingBatchService;
    }

    public override void Configure()
    {
        Post("manage/clothing/batches/{clothingBatchId}/ordered");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(
        MarkClothingBatchOrderedRequest req,
        CancellationToken ct
    )
    {
        var result = await _clothingBatchService.MarkOrderedAsync(req.ClothingBatchId, ct);
        if (!result.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(result.Error, ct);
            return;
        }

        await Send.NoContentAsync(ct);
    }
}

public sealed record MarkClothingBatchOrderedRequest
{
    [RouteParam]
    public required int ClothingBatchId { get; init; }
}

public sealed class MarkClothingBatchOrderedValidator : Validator<MarkClothingBatchOrderedRequest>
{
    public MarkClothingBatchOrderedValidator()
    {
        RuleFor(request => request.ClothingBatchId).GreaterThan(0);
    }
}
