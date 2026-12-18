using FastEndpoints;
using Furria.Api.Authorization;
using Furria.Api.Media;
using Furria.Application.Clothing;
using Furria.Core.Clothing;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class GetClothingCatalogue : EndpointWithoutRequest<GetClothingCatalogueResponse>
{
    private readonly ClothingCatalogueService _clothingCatalogueService;

    public GetClothingCatalogue(ClothingCatalogueService clothingCatalogueService)
    {
        _clothingCatalogueService = clothingCatalogueService;
    }

    public override void Configure()
    {
        Get("clothing/catalogue");
        Definition.RequireAffiliation();
    }

    public override async Task HandleAsync(CancellationToken ct)
    {
        var articles = await _clothingCatalogueService.CatalogueAsync(User.PersonId(), ct);
        await Send.OkAsync(
            new GetClothingCatalogueResponse { Articles = [.. articles.Select(ToDto)] },
            cancellation: ct
        );
    }

    private static ClothingCatalogueArticleDto ToDto(ClothingCatalogueArticleSummary article) =>
        new()
        {
            ClothingArticleId = article.ClothingArticleId,
            Name = article.Name,
            Kind = article.Kind,
            Category = article.Category,
            Silhouette = article.Silhouette,
            FromPriceCents = article.FromPriceCents,
            IsPersonalisable = article.IsPersonalisable,
            FrontPhoto = PictureDto.From(article.FrontPhoto),
            Colours =
            [
                .. article.Colours.Select(colour => new ClothingCatalogueColourDto
                {
                    ColourName = colour.ColourName,
                    ColourHex = colour.ColourHex,
                }),
            ],
            ForGroups = [.. article.ForGroups.Select(ClothingGroupDto.From)],
        };
}

public sealed record GetClothingCatalogueResponse
{
    public required IReadOnlyList<ClothingCatalogueArticleDto> Articles { get; init; }
}

public sealed record ClothingCatalogueArticleDto
{
    public required int ClothingArticleId { get; init; }

    public required string Name { get; init; }

    public required ClothingArticleKind Kind { get; init; }

    public required ClothingCategory Category { get; init; }

    public required ClothingSilhouette Silhouette { get; init; }

    public required int FromPriceCents { get; init; }

    public required bool IsPersonalisable { get; init; }

    public required PictureDto? FrontPhoto { get; init; }

    public required IReadOnlyList<ClothingCatalogueColourDto> Colours { get; init; }

    public required IReadOnlyList<ClothingGroupDto> ForGroups { get; init; }
}

public sealed record ClothingCatalogueColourDto
{
    public required string ColourName { get; init; }

    public required string ColourHex { get; init; }
}
