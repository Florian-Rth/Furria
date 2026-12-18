using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Media;
using Furria.Application.Authorization;
using Furria.Application.Clothing;
using Furria.Core.Clothing;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class GetManagedClothingArticleById
    : Endpoint<GetManagedClothingArticleByIdRequest, GetManagedClothingArticleByIdResponse>
{
    private readonly ClothingArticleService _clothingArticleService;

    public GetManagedClothingArticleById(ClothingArticleService clothingArticleService)
    {
        _clothingArticleService = clothingArticleService;
    }

    public override void Configure()
    {
        Get("manage/clothing/articles/{clothingArticleId}");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(
        GetManagedClothingArticleByIdRequest req,
        CancellationToken ct
    )
    {
        var article = await _clothingArticleService.ManagedArticleAsync(req.ClothingArticleId, ct);
        if (article is null)
        {
            await Send.NotFoundAsync(ct);
            return;
        }

        await Send.OkAsync(ToResponse(article), cancellation: ct);
    }

    private static GetManagedClothingArticleByIdResponse ToResponse(
        ManagedClothingArticleDetails article
    ) =>
        new()
        {
            ClothingArticleId = article.ClothingArticleId,
            Name = article.Name,
            Kind = article.Kind,
            Category = article.Category,
            BasePriceCents = article.BasePriceCents,
            Silhouette = article.Silhouette,
            IsPersonalisable = article.IsPersonalisable,
            Audience = article.Audience,
            Groups = [.. article.Groups.Select(ClothingGroupDto.From)],
            FrontPhoto = PictureEditingDto.From(article.FrontPhoto),
            BackPhoto = PictureEditingDto.From(article.BackPhoto),
            Variants = [.. article.Variants.Select(ToDto)],
            ArchivedAt = article.ArchivedAt,
            AudienceGone = article.AudienceGone,
            VariantsVersion = article.VariantsVersion,
            PrintAreas = [.. article.PrintAreas.Select(PrintAreaDto.From)],
        };

    private static ManagedClothingVariantDto ToDto(ManagedClothingVariantDetails variant) =>
        new()
        {
            ClothingVariantId = variant.ClothingVariantId,
            ColourName = variant.ColourName,
            ColourHex = variant.ColourHex,
            Size = variant.Size,
            SurchargeCents = variant.SurchargeCents,
            IsActive = variant.IsActive,
            IsReferenced = variant.IsReferenced,
        };
}

public sealed record GetManagedClothingArticleByIdRequest
{
    [RouteParam]
    public required int ClothingArticleId { get; init; }
}

public sealed class GetManagedClothingArticleByIdValidator
    : Validator<GetManagedClothingArticleByIdRequest>
{
    public GetManagedClothingArticleByIdValidator()
    {
        RuleFor(request => request.ClothingArticleId).GreaterThan(0);
    }
}

public sealed record GetManagedClothingArticleByIdResponse
{
    public required int ClothingArticleId { get; init; }

    public required string Name { get; init; }

    public required ClothingArticleKind Kind { get; init; }

    public required ClothingCategory Category { get; init; }

    public required int BasePriceCents { get; init; }

    public required ClothingSilhouette Silhouette { get; init; }

    public required bool IsPersonalisable { get; init; }

    public required ClothingAudience Audience { get; init; }

    public required IReadOnlyList<ClothingGroupDto> Groups { get; init; }

    public required PictureEditingDto? FrontPhoto { get; init; }

    public required PictureEditingDto? BackPhoto { get; init; }

    public required IReadOnlyList<ManagedClothingVariantDto> Variants { get; init; }

    public required DateTimeOffset? ArchivedAt { get; init; }

    public required bool AudienceGone { get; init; }

    public required int VariantsVersion { get; init; }

    public required IReadOnlyList<PrintAreaDto> PrintAreas { get; init; }
}

public sealed record ManagedClothingVariantDto
{
    public required int ClothingVariantId { get; init; }

    public required string ColourName { get; init; }

    public required string ColourHex { get; init; }

    public required string Size { get; init; }

    public required int SurchargeCents { get; init; }

    public required bool IsActive { get; init; }

    public required bool IsReferenced { get; init; }
}
