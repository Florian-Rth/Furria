using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Authorization;
using Furria.Application.Clothing;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class PutClothingVariants : Endpoint<PutClothingVariantsRequest>
{
    private readonly ClothingArticleService _clothingArticleService;

    public PutClothingVariants(ClothingArticleService clothingArticleService)
    {
        _clothingArticleService = clothingArticleService;
    }

    public override void Configure()
    {
        Put("manage/clothing/articles/{clothingArticleId}/variants");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(PutClothingVariantsRequest req, CancellationToken ct)
    {
        var result = await _clothingArticleService.ReplaceVariantsAsync(
            new ClothingVariantsCommand
            {
                ClothingArticleId = req.ClothingArticleId,
                VariantsVersion = req.VariantsVersion,
                Variants =
                [
                    .. PutClothingVariantsValidator
                        .FieldsOf(req)
                        .Select(ClothingArticleRules.ToSettings),
                ],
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

public sealed record PutClothingVariantsRequest
{
    [RouteParam]
    public required int ClothingArticleId { get; init; }

    public required int VariantsVersion { get; init; }

    public required IReadOnlyList<ClothingVariantDataDto> Variants { get; init; }
}

public sealed record ClothingVariantDataDto
{
    public required int? ClothingVariantId { get; init; }

    public required string ColourName { get; init; }

    public required string ColourHex { get; init; }

    public required string Size { get; init; }

    public required int SurchargeCents { get; init; }

    public required bool IsActive { get; init; }
}

public sealed class PutClothingVariantsValidator : Validator<PutClothingVariantsRequest>
{
    public PutClothingVariantsValidator()
    {
        RuleFor(request => request.ClothingArticleId).GreaterThan(0);
        RuleFor(request => request.Variants).NotNull();
        this.Variants(FieldsOf);
    }

    internal static IReadOnlyList<ClothingVariantFields> FieldsOf(
        PutClothingVariantsRequest request
    ) =>
        [
            .. (request.Variants ?? []).Select(variant => new ClothingVariantFields(
                variant.ClothingVariantId,
                variant.ColourName,
                variant.ColourHex,
                variant.Size,
                variant.SurchargeCents,
                variant.IsActive
            )),
        ];
}
