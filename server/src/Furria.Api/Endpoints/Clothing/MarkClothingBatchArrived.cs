using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Authorization;
using Furria.Application.Clothing;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class MarkClothingBatchArrived : Endpoint<MarkClothingBatchArrivedRequest>
{
    private readonly ClothingBatchService _clothingBatchService;

    public MarkClothingBatchArrived(ClothingBatchService clothingBatchService)
    {
        _clothingBatchService = clothingBatchService;
    }

    public override void Configure()
    {
        Post("manage/clothing/batches/{clothingBatchId}/arrived");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(
        MarkClothingBatchArrivedRequest req,
        CancellationToken ct
    )
    {
        var result = await _clothingBatchService.ArriveAsync(
            new ClothingBatchArrivalCommand
            {
                ClothingBatchId = req.ClothingBatchId,
                Received = [.. req.Received.Select(entry => entry.ToQuantity())],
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

public sealed record MarkClothingBatchArrivedRequest
{
    [RouteParam]
    public required int ClothingBatchId { get; init; }

    public required IReadOnlyList<ClothingBatchQuantityDto> Received { get; init; }
}

public sealed class MarkClothingBatchArrivedValidator : Validator<MarkClothingBatchArrivedRequest>
{
    public MarkClothingBatchArrivedValidator()
    {
        RuleFor(request => request.ClothingBatchId).GreaterThan(0);
        RuleFor(request => request.Received).ReceivedQuantities();
    }
}
