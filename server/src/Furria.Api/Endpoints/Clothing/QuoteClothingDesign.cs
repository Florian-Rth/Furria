using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class QuoteClothingDesign
    : Endpoint<QuoteClothingDesignRequest, QuoteClothingDesignResponse>
{
    private readonly ClothingDesignService _clothingDesignService;

    public QuoteClothingDesign(ClothingDesignService clothingDesignService)
    {
        _clothingDesignService = clothingDesignService;
    }

    public override void Configure()
    {
        Post("clothing/designs/quote");
        Definition.RequireAffiliation();
    }

    public override async Task HandleAsync(QuoteClothingDesignRequest req, CancellationToken ct)
    {
        if (User.PersonId() is not { } personId)
        {
            await Send.UnauthorizedAsync(ct);
            return;
        }

        var result = await _clothingDesignService.QuoteAsync(
            new()
            {
                PersonId = personId,
                ClothingArticleId = req.ClothingArticleId,
                Design = req.Design.ToDraft(),
            },
            ct
        );
        if (!result.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(result.Error, ct);
            return;
        }

        await Send.OkAsync(
            new QuoteClothingDesignResponse
            {
                PrintPriceCents = result.Value.PrintPriceCents,
                Areas =
                [
                    .. result.Value.Areas.Select(area => new ClothingDesignAreaQuoteDto
                    {
                        PrintAreaId = area.PrintAreaId,
                        DesignHeightMm = area.DesignHeightMm,
                        PriceCents = area.PriceCents,
                    }),
                ],
            },
            cancellation: ct
        );
    }
}

public sealed record QuoteClothingDesignRequest
{
    public required int ClothingArticleId { get; init; }

    public required ClothingDesignDataDto Design { get; init; }
}

public sealed class QuoteClothingDesignValidator : Validator<QuoteClothingDesignRequest>
{
    public QuoteClothingDesignValidator()
    {
        RuleFor(request => request.ClothingArticleId).GreaterThan(0);
        RuleFor(request => request.Design)
            .Cascade(CascadeMode.Stop)
            .NotNull()
            .SetValidator(new ClothingDesignDataValidator());
    }
}

public sealed record QuoteClothingDesignResponse
{
    public required int PrintPriceCents { get; init; }

    public required IReadOnlyList<ClothingDesignAreaQuoteDto> Areas { get; init; }
}

public sealed record ClothingDesignAreaQuoteDto
{
    public required int PrintAreaId { get; init; }

    public required double DesignHeightMm { get; init; }

    public required int PriceCents { get; init; }
}
