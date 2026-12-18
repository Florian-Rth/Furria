using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Authorization;
using Furria.Application.Clothing;
using Furria.Core.Clothing;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class HandOutClothingOrderLines : Endpoint<HandOutClothingOrderLinesRequest>
{
    private readonly ClothingOrderService _clothingOrderService;

    public HandOutClothingOrderLines(ClothingOrderService clothingOrderService)
    {
        _clothingOrderService = clothingOrderService;
    }

    public override void Configure()
    {
        Post("manage/clothing/orders/{clothingOrderId}/hand-out");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(
        HandOutClothingOrderLinesRequest req,
        CancellationToken ct
    )
    {
        var result = await _clothingOrderService.HandOutAsync(
            new ClothingHandOutCommand
            {
                ClothingOrderId = req.ClothingOrderId,
                ClothingOrderLineIds = req.ClothingOrderLineIds,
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

public sealed record HandOutClothingOrderLinesRequest
{
    [RouteParam]
    public required int ClothingOrderId { get; init; }

    public required IReadOnlyList<int> ClothingOrderLineIds { get; init; }
}

public sealed class HandOutClothingOrderLinesValidator : Validator<HandOutClothingOrderLinesRequest>
{
    private const string DistinctMessage = "Jede Position kommt einmal vor.";

    private static readonly string LinesMessage =
        $"Es werden 1 bis {ClothingOrder.MaxLines} Positionen ausgegeben.";

    public HandOutClothingOrderLinesValidator()
    {
        RuleFor(request => request.ClothingOrderId).GreaterThan(0);
        RuleFor(request => request.ClothingOrderLineIds)
            .Cascade(CascadeMode.Stop)
            .NotNull()
            .Must(ids => ids.Count is > 0 and <= ClothingOrder.MaxLines)
            .WithMessage(LinesMessage)
            .Must(ids => ids.Distinct().Count() == ids.Count)
            .WithMessage(DistinctMessage);
        RuleForEach(request => request.ClothingOrderLineIds).GreaterThan(0);
    }
}
