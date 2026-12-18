using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Authorization;
using Furria.Application.Clothing;
using Furria.Core.Clothing;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class PostClothingPayment
    : Endpoint<PostClothingPaymentRequest, PostClothingPaymentResponse>
{
    private readonly ClothingPaymentService _clothingPaymentService;

    public PostClothingPayment(ClothingPaymentService clothingPaymentService)
    {
        _clothingPaymentService = clothingPaymentService;
    }

    public override void Configure()
    {
        Post("manage/clothing/orders/{clothingOrderId}/payments");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(PostClothingPaymentRequest req, CancellationToken ct)
    {
        var result = await _clothingPaymentService.BookAsync(
            new ClothingPaymentCommand
            {
                ClothingOrderId = req.ClothingOrderId,
                RequestKey = req.RequestKey,
                AmountCents = req.AmountCents,
                BookedByPersonId = User.PersonId(),
            },
            ct
        );
        if (!result.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(result.Error, ct);
            return;
        }

        await Send.OkAsync(
            new PostClothingPaymentResponse { ClothingPaymentId = result.Value },
            cancellation: ct
        );
    }
}

public sealed record PostClothingPaymentRequest
{
    [RouteParam]
    public required int ClothingOrderId { get; init; }

    public required Guid RequestKey { get; init; }

    public required int AmountCents { get; init; }
}

public sealed class PostClothingPaymentValidator : Validator<PostClothingPaymentRequest>
{
    public PostClothingPaymentValidator()
    {
        RuleFor(request => request.ClothingOrderId).GreaterThan(0);
        RuleFor(request => request.RequestKey).NotEmpty();
        RuleFor(request => request.AmountCents).InclusiveBetween(1, ClothingPayment.MaxAmountCents);
    }
}

public sealed record PostClothingPaymentResponse
{
    public required int ClothingPaymentId { get; init; }
}
