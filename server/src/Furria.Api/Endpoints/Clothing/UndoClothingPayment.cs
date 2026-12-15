using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Authorization;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class UndoClothingPayment : Endpoint<UndoClothingPaymentRequest>
{
    private readonly ClothingPaymentService _clothingPaymentService;

    public UndoClothingPayment(ClothingPaymentService clothingPaymentService)
    {
        _clothingPaymentService = clothingPaymentService;
    }

    public override void Configure()
    {
        Post("manage/clothing/payments/{clothingPaymentId}/undo");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(UndoClothingPaymentRequest req, CancellationToken ct)
    {
        var result = await _clothingPaymentService.UndoAsync(
            req.ClothingPaymentId,
            User.PersonId(),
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

public sealed record UndoClothingPaymentRequest
{
    [RouteParam]
    public required int ClothingPaymentId { get; init; }
}

public sealed class UndoClothingPaymentValidator : Validator<UndoClothingPaymentRequest>
{
    public UndoClothingPaymentValidator()
    {
        RuleFor(request => request.ClothingPaymentId).GreaterThan(0);
    }
}
