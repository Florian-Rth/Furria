using FastEndpoints;
using Furria.Api.Authorization;
using Furria.Api.Media;
using Furria.Application.Authorization;
using Furria.Application.Clothing;
using Furria.Core.Clothing;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class GetManagedClothingArticles
    : EndpointWithoutRequest<GetManagedClothingArticlesResponse>
{
    private readonly ClothingArticleService _clothingArticleService;

    public GetManagedClothingArticles(ClothingArticleService clothingArticleService)
    {
        _clothingArticleService = clothingArticleService;
    }

    public override void Configure()
    {
        Get("manage/clothing/articles");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(CancellationToken ct)
    {
        var articles = await _clothingArticleService.ManagedArticlesAsync(ct);
        await Send.OkAsync(
            new GetManagedClothingArticlesResponse { Articles = [.. articles.Select(ToDto)] },
            cancellation: ct
        );
    }

    private static ManagedClothingArticleSummaryDto ToDto(ManagedClothingArticleSummary article) =>
        new()
        {
            ClothingArticleId = article.ClothingArticleId,
            Name = article.Name,
            Kind = article.Kind,
            Category = article.Category,
            Silhouette = article.Silhouette,
            BasePriceCents = article.BasePriceCents,
            Audience = article.Audience,
            Groups = [.. article.Groups.Select(ClothingGroupDto.From)],
            FrontPhoto = PictureDto.From(article.FrontPhoto),
            VariantCount = article.VariantCount,
            ActiveVariantCount = article.ActiveVariantCount,
            ArchivedAt = article.ArchivedAt,
            AudienceGone = article.AudienceGone,
        };
}

public sealed record GetManagedClothingArticlesResponse
{
    public required IReadOnlyList<ManagedClothingArticleSummaryDto> Articles { get; init; }
}

public sealed record ManagedClothingArticleSummaryDto
{
    public required int ClothingArticleId { get; init; }

    public required string Name { get; init; }

    public required ClothingArticleKind Kind { get; init; }

    public required ClothingCategory Category { get; init; }

    public required ClothingSilhouette Silhouette { get; init; }

    public required int BasePriceCents { get; init; }

    public required ClothingAudience Audience { get; init; }

    public required IReadOnlyList<ClothingGroupDto> Groups { get; init; }

    public required PictureDto? FrontPhoto { get; init; }

    public required int VariantCount { get; init; }

    public required int ActiveVariantCount { get; init; }

    public required DateTimeOffset? ArchivedAt { get; init; }

    public required bool AudienceGone { get; init; }
}
