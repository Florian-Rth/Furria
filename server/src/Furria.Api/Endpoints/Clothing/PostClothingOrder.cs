using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Clothing;
using Furria.Core.Clothing;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class PostClothingOrder
    : Endpoint<PostClothingOrderRequest, PostClothingOrderResponse>
{
    private readonly ClothingOrderService _clothingOrderService;

    public PostClothingOrder(ClothingOrderService clothingOrderService)
    {
        _clothingOrderService = clothingOrderService;
    }

    public override void Configure()
    {
        Post("clothing/orders");
        Definition.RequireAffiliation();
    }

    public override async Task HandleAsync(PostClothingOrderRequest req, CancellationToken ct)
    {
        if (User.PersonId() is not { } personId)
        {
            await Send.UnauthorizedAsync(ct);
            return;
        }

        var result = await _clothingOrderService.PlaceAsync(
            new ClothingOrderCommand
            {
                PersonId = personId,
                RequestKey = req.RequestKey,
                Items =
                [
                    .. req.Lines.Select(line => new ClothingOrderItem(
                        line.ClothingVariantId,
                        line.Quantity,
                        line.Design?.ToDraft(),
                        line.Design?.ExpectedPrintPriceCents
                    )),
                ],
            },
            ct
        );
        if (!result.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(result.Error, ct);
            return;
        }

        await Send.OkAsync(
            new PostClothingOrderResponse { ClothingOrderId = result.Value },
            cancellation: ct
        );
    }
}

public sealed record PostClothingOrderRequest
{
    public required Guid RequestKey { get; init; }

    public required IReadOnlyList<ClothingOrderLineDataDto> Lines { get; init; }
}

public sealed record ClothingOrderLineDataDto
{
    public required int ClothingVariantId { get; init; }

    public required int Quantity { get; init; }

    public ClothingDesignDataDto? Design { get; init; }
}

public sealed class PostClothingOrderValidator : Validator<PostClothingOrderRequest>
{
    private const int MaxQuantity = 20;
    private const int MaxPathCharsPerOrder = 1_200_000;
    private const string DistinctMessage = "Jede Variante ohne Personalisierung kommt einmal vor.";
    private const string PathSizeMessage = "Die Personalisierungen sind zusammen zu groß.";
    private const string QuotedPriceMessage =
        "Eine Personalisierung nennt den zuletzt berechneten Druckpreis.";

    private static readonly string QuantityMessage =
        $"Du bestellst 1 bis {MaxQuantity} Stück je Variante.";
    private static readonly string LinesMessage =
        $"Eine Bestellung hat 1 bis {ClothingOrder.MaxLines} Stück.";

    public PostClothingOrderValidator()
    {
        RuleFor(request => request.RequestKey).NotEmpty();
        RuleFor(request => request.Lines)
            .Cascade(CascadeMode.Stop)
            .NotNull()
            .Must(lines => lines.All(line => line is not null))
            .WithMessage(LinesMessage)
            .Must(lines =>
                lines.Count > 0 && lines.Sum(line => (long)line.Quantity) <= ClothingOrder.MaxLines
            )
            .WithMessage(LinesMessage)
            .Must(lines =>
            {
                var plain = lines.Where(line => line.Design is null).ToList();
                return plain.Select(line => line.ClothingVariantId).Distinct().Count()
                    == plain.Count;
            })
            .WithMessage(DistinctMessage)
            .Must(lines =>
                lines.Sum(line =>
                    line.Design?.Areas is { } areas
                        ? ClothingDesignDataValidator.PathCharsOf(areas)
                        : 0
                ) <= MaxPathCharsPerOrder
            )
            .WithMessage(PathSizeMessage);
        RuleForEach(request => request.Lines)
            .ChildRules(line =>
            {
                line.RuleFor(fields => fields.ClothingVariantId).GreaterThan(0);
                line.RuleFor(fields => fields.Quantity)
                    .InclusiveBetween(1, MaxQuantity)
                    .WithMessage(QuantityMessage);
                line.RuleFor(fields => fields.Design!)
                    .SetValidator(new ClothingDesignDataValidator())
                    .When(fields => fields.Design is not null);
                line.RuleFor(fields => fields.Design!.ExpectedPrintPriceCents)
                    .Cascade(CascadeMode.Stop)
                    .NotNull()
                    .WithMessage(QuotedPriceMessage)
                    .GreaterThanOrEqualTo(0)
                    .When(fields => fields.Design is not null);
            });
    }
}

public sealed record PostClothingOrderResponse
{
    public required int ClothingOrderId { get; init; }
}
