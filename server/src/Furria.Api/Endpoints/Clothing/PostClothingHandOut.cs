using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Authorization;
using Furria.Application.Clothing;
using Furria.Core.Clothing;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class PostClothingHandOut
    : Endpoint<PostClothingHandOutRequest, PostClothingHandOutResponse>
{
    private readonly ClothingOrderService _clothingOrderService;

    public PostClothingHandOut(ClothingOrderService clothingOrderService)
    {
        _clothingOrderService = clothingOrderService;
    }

    public override void Configure()
    {
        Post("manage/clothing/hand-outs");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(PostClothingHandOutRequest req, CancellationToken ct)
    {
        var result = await _clothingOrderService.ProvideAsync(
            new ClothingProvisionCommand
            {
                PersonId = req.PersonId,
                RequestKey = req.RequestKey,
                ClothingVariantIds = [.. req.Lines.Select(line => line.ClothingVariantId)],
                PaidCents = req.PaidCents,
                ByPersonId = User.PersonId(),
            },
            ct
        );
        if (!result.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(result.Error, ct);
            return;
        }

        await Send.OkAsync(
            new PostClothingHandOutResponse { ClothingOrderId = result.Value },
            cancellation: ct
        );
    }
}

public sealed record PostClothingHandOutRequest
{
    public required int PersonId { get; init; }

    public required Guid RequestKey { get; init; }

    public required IReadOnlyList<ClothingHandOutLineDataDto> Lines { get; init; }

    public int? PaidCents { get; init; }
}

public sealed record ClothingHandOutLineDataDto
{
    public required int ClothingVariantId { get; init; }
}

public sealed class PostClothingHandOutValidator : Validator<PostClothingHandOutRequest>
{
    private static readonly string LinesMessage =
        $"Es werden 1 bis {ClothingOrder.MaxLines} Stück ausgegeben.";

    public PostClothingHandOutValidator()
    {
        RuleFor(request => request.PersonId).GreaterThan(0);
        RuleFor(request => request.RequestKey).NotEmpty();
        RuleFor(request => request.Lines)
            .Cascade(CascadeMode.Stop)
            .NotNull()
            .Must(lines => lines.Count is > 0 and <= ClothingOrder.MaxLines)
            .WithMessage(LinesMessage);
        RuleForEach(request => request.Lines)
            .ChildRules(line => line.RuleFor(fields => fields.ClothingVariantId).GreaterThan(0));
        RuleFor(request => request.PaidCents)
            .InclusiveBetween(0, ClothingPayment.MaxAmountCents)
            .When(request => request.PaidCents is not null);
    }
}

public sealed record PostClothingHandOutResponse
{
    public required int ClothingOrderId { get; init; }
}
