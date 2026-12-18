using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Media;
using Furria.Application.Clothing;
using Furria.Core.Clothing;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class GetClothingArticleById
    : Endpoint<GetClothingArticleByIdRequest, GetClothingArticleByIdResponse>
{
    private readonly ClothingCatalogueService _clothingCatalogueService;

    public GetClothingArticleById(ClothingCatalogueService clothingCatalogueService)
    {
        _clothingCatalogueService = clothingCatalogueService;
    }

    public override void Configure()
    {
        Get("clothing/articles/{clothingArticleId}");
        Definition.RequireAffiliation();
    }

    public override async Task HandleAsync(GetClothingArticleByIdRequest req, CancellationToken ct)
    {
        var article = await _clothingCatalogueService.ShopArticleAsync(
            req.ClothingArticleId,
            User.PersonId(),
            ct
        );
        if (article is null)
        {
            await Send.NotFoundAsync(ct);
            return;
        }

        await Send.OkAsync(ToResponse(article), cancellation: ct);
    }

    private static GetClothingArticleByIdResponse ToResponse(ClothingShopArticleDetails article) =>
        new()
        {
            ClothingArticleId = article.ClothingArticleId,
            Name = article.Name,
            Kind = article.Kind,
            Category = article.Category,
            Silhouette = article.Silhouette,
            BasePriceCents = article.BasePriceCents,
            IsPersonalisable = article.IsPersonalisable,
            IsPersonalisationOffered = article.IsPersonalisationOffered,
            FrontPhoto = PictureDto.From(article.FrontPhoto),
            BackPhoto = PictureDto.From(article.BackPhoto),
            ForGroups = [.. article.ForGroups.Select(ClothingGroupDto.From)],
            HoldsOpenLoan = article.HoldsOpenLoan,
            Batch = article.Batch is { } batch
                ? new ClothingShopBatchDto
                {
                    OrderDeadline = batch.OrderDeadline,
                    ExpectedDeliveryText = batch.ExpectedDeliveryText,
                }
                : null,
            Variants =
            [
                .. article.Variants.Select(variant => new ClothingShopVariantDto
                {
                    ClothingVariantId = variant.ClothingVariantId,
                    ColourName = variant.ColourName,
                    ColourHex = variant.ColourHex,
                    Size = variant.Size,
                    SurchargeCents = variant.SurchargeCents,
                    PriceCents = variant.PriceCents,
                    Availability = variant.Availability,
                }),
            ],
            PrintAreas = [.. article.PrintAreas.Select(PrintAreaDto.From)],
            Templates = [.. article.Templates.Select(ToDto)],
            FixedLogos = [.. article.FixedLogos.Select(PrintLogoDto.From)],
            OwnGroups = [.. article.OwnGroups.Select(ClothingGroupDto.From)],
            Foils =
            [
                .. article.Foils.Select(foil => new ClothingShopFoilDto
                {
                    PlotFoilId = foil.PlotFoilId,
                    Name = foil.Name,
                    ColourHex = foil.ColourHex,
                    Material = foil.Material,
                }),
            ],
            PlotFonts = article.PlotFonts,
        };

    private static ClothingShopTemplateDto ToDto(PrintTemplateSummary template) =>
        new()
        {
            PrintTemplateId = template.PrintTemplateId,
            Name = template.Name,
            Slots = [.. template.Slots.Select(PrintTemplateSlotDto.From)],
        };
}

public sealed record GetClothingArticleByIdRequest
{
    [RouteParam]
    public required int ClothingArticleId { get; init; }
}

public sealed class GetClothingArticleByIdValidator : Validator<GetClothingArticleByIdRequest>
{
    public GetClothingArticleByIdValidator()
    {
        RuleFor(request => request.ClothingArticleId).GreaterThan(0);
    }
}

public sealed record GetClothingArticleByIdResponse
{
    public required int ClothingArticleId { get; init; }

    public required string Name { get; init; }

    public required ClothingArticleKind Kind { get; init; }

    public required ClothingCategory Category { get; init; }

    public required ClothingSilhouette Silhouette { get; init; }

    public required int BasePriceCents { get; init; }

    public required bool IsPersonalisable { get; init; }

    public required bool IsPersonalisationOffered { get; init; }

    public required PictureDto? FrontPhoto { get; init; }

    public required PictureDto? BackPhoto { get; init; }

    public required IReadOnlyList<ClothingGroupDto> ForGroups { get; init; }

    public required bool HoldsOpenLoan { get; init; }

    public required ClothingShopBatchDto? Batch { get; init; }

    public required IReadOnlyList<ClothingShopVariantDto> Variants { get; init; }

    public required IReadOnlyList<PrintAreaDto> PrintAreas { get; init; }

    public required IReadOnlyList<ClothingShopTemplateDto> Templates { get; init; }

    public required IReadOnlyList<PrintLogoDto> FixedLogos { get; init; }

    public required IReadOnlyList<ClothingGroupDto> OwnGroups { get; init; }

    public required IReadOnlyList<ClothingShopFoilDto> Foils { get; init; }

    public required IReadOnlyList<PlotFont> PlotFonts { get; init; }
}

public sealed record ClothingShopTemplateDto
{
    public required int PrintTemplateId { get; init; }

    public required string Name { get; init; }

    public required IReadOnlyList<PrintTemplateSlotDto> Slots { get; init; }
}

public sealed record ClothingShopFoilDto
{
    public required int PlotFoilId { get; init; }

    public required string Name { get; init; }

    public required string ColourHex { get; init; }

    public required PlotFoilMaterial Material { get; init; }
}

public sealed record ClothingShopBatchDto
{
    public required DateTimeOffset OrderDeadline { get; init; }

    public required string? ExpectedDeliveryText { get; init; }
}

public sealed record ClothingShopVariantDto
{
    public required int ClothingVariantId { get; init; }

    public required string ColourName { get; init; }

    public required string ColourHex { get; init; }

    public required string Size { get; init; }

    public required int SurchargeCents { get; init; }

    public required int PriceCents { get; init; }

    public required ClothingAvailability Availability { get; init; }
}
