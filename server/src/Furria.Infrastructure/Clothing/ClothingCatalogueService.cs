using System.Diagnostics.Contracts;
using System.Linq.Expressions;
using Furria.Application.Clothing;
using Furria.Core.Clothing;
using Furria.Core.Club;
using Furria.Core.Media;
using Furria.Core.Ties;
using Furria.Infrastructure.Media;
using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.Clothing;

public sealed class ClothingCatalogueService
{
    private readonly AppDbContext _dbContext;
    private readonly MediaPictures _pictures;
    private readonly TimeProvider _timeProvider;

    public ClothingCatalogueService(
        AppDbContext dbContext,
        MediaPictures pictures,
        TimeProvider timeProvider
    )
    {
        _dbContext = dbContext;
        _pictures = pictures;
        _timeProvider = timeProvider;
    }

    public async Task<IReadOnlyList<ClothingCatalogueArticleSummary>> CatalogueAsync(
        int? personId,
        CancellationToken ct
    )
    {
        var groupIds = await GroupIdsOfAsync(personId, ct);
        var rows = await _dbContext
            .ClothingArticles.AsNoTracking()
            .Where(ShownTo(groupIds))
            .OrderBy(article => article.SortOrder)
            .ThenBy(article => article.Id)
            .Select(article => new CatalogueRow(
                article.Id,
                article.Name,
                article.Kind,
                article.Category,
                article.Silhouette,
                article.BasePriceCents
                    + article
                        .Variants.Where(variant => variant.IsActive)
                        .Min(variant => variant.SurchargeCents),
                article.IsPersonalisable,
                article.FrontPhotoId,
                article.FrontPhoto == null ? null : article.FrontPhoto.RenderedAt,
                article
                    .Variants.Where(variant => variant.IsActive)
                    .OrderBy(variant => variant.SortOrder)
                    .ThenBy(variant => variant.Id)
                    .Select(variant => new ClothingColourSummary
                    {
                        ColourName = variant.ColourName,
                        ColourHex = variant.ColourHex,
                    })
                    .ToList(),
                article
                    .Groups.Where(link => groupIds.Contains(link.GroupId))
                    .OrderBy(link => link.Group!.Name)
                    .Select(link => new ClothingGroupSummary
                    {
                        GroupId = link.GroupId,
                        Name = link.Group!.Name,
                    })
                    .ToList()
            ))
            .ToListAsync(ct);

        return [.. rows.Select(CatalogueSummaryOf)];
    }

    public async Task<ClothingShopArticleDetails?> ShopArticleAsync(
        int clothingArticleId,
        int? personId,
        CancellationToken ct
    )
    {
        var groupIds = await GroupIdsOfAsync(personId, ct);
        var row = await _dbContext
            .ClothingArticles.AsNoTracking()
            .Where(article => article.Id == clothingArticleId)
            .Where(ShownTo(groupIds))
            .Select(article => new ShopArticleRow(
                article.Id,
                article.Name,
                article.Kind,
                article.Category,
                article.Silhouette,
                article.BasePriceCents,
                article.IsPersonalisable,
                article.FrontPhotoId,
                article.FrontPhoto == null ? null : article.FrontPhoto.RenderedAt,
                article.BackPhotoId,
                article.BackPhoto == null ? null : article.BackPhoto.RenderedAt,
                article
                    .Groups.Where(link => groupIds.Contains(link.GroupId))
                    .OrderBy(link => link.Group!.Name)
                    .Select(link => new ClothingGroupSummary
                    {
                        GroupId = link.GroupId,
                        Name = link.Group!.Name,
                    })
                    .ToList(),
                article
                    .Variants.Where(variant => variant.IsActive)
                    .OrderBy(variant => variant.SortOrder)
                    .ThenBy(variant => variant.Id)
                    .Select(variant => new ClothingShopVariantSummary
                    {
                        ClothingVariantId = variant.Id,
                        ColourName = variant.ColourName,
                        ColourHex = variant.ColourHex,
                        Size = variant.Size,
                        SurchargeCents = variant.SurchargeCents,
                        PriceCents = article.BasePriceCents + variant.SurchargeCents,
                    })
                    .ToList()
            ))
            .SingleOrDefaultAsync(ct);

        return row is null ? null : ShopDetailsOf(row);
    }

    private async Task<List<int>> GroupIdsOfAsync(int? personId, CancellationToken ct) =>
        personId is null
            ? []
            : await _dbContext
                .GroupMemberships.AsNoTracking()
                .Where(Conferring.GroupMemberships(ClubClock.Today(_timeProvider)))
                .Where(membership => membership.PersonId == personId)
                .Select(membership => membership.GroupId)
                .Distinct()
                .ToListAsync(ct);

    [Pure]
    private static Expression<Func<ClothingArticle, bool>> ShownTo(List<int> groupIds) =>
        article =>
            article.ArchivedAt == null
            && article.Variants.Any(variant => variant.IsActive)
            && (
                article.Audience == ClothingAudience.AllMembers
                || article.Groups.Any(link => groupIds.Contains(link.GroupId))
            );

    private ClothingCatalogueArticleSummary CatalogueSummaryOf(CatalogueRow row) =>
        new()
        {
            ClothingArticleId = row.ClothingArticleId,
            Name = row.Name,
            Kind = row.Kind,
            Category = row.Category,
            Silhouette = row.Silhouette,
            FromPriceCents = row.FromPriceCents,
            IsPersonalisable = row.IsPersonalisable,
            FrontPhoto = _pictures.Of(
                MediaOwner.ClothingArticlePhoto(row.ClothingArticleId, ClothingPhotoSide.Front),
                row.FrontPhotoId,
                row.FrontPhotoRenderedAt
            ),
            Colours =
            [
                .. row.Colours.DistinctBy(
                    colour => colour.ColourName,
                    StringComparer.OrdinalIgnoreCase
                ),
            ],
            ForGroups = row.ForGroups,
        };

    private ClothingShopArticleDetails ShopDetailsOf(ShopArticleRow row) =>
        new()
        {
            ClothingArticleId = row.ClothingArticleId,
            Name = row.Name,
            Kind = row.Kind,
            Category = row.Category,
            Silhouette = row.Silhouette,
            BasePriceCents = row.BasePriceCents,
            IsPersonalisable = row.IsPersonalisable,
            FrontPhoto = _pictures.Of(
                MediaOwner.ClothingArticlePhoto(row.ClothingArticleId, ClothingPhotoSide.Front),
                row.FrontPhotoId,
                row.FrontPhotoRenderedAt
            ),
            BackPhoto = _pictures.Of(
                MediaOwner.ClothingArticlePhoto(row.ClothingArticleId, ClothingPhotoSide.Back),
                row.BackPhotoId,
                row.BackPhotoRenderedAt
            ),
            ForGroups = row.ForGroups,
            Variants = row.Variants,
        };

    private sealed record CatalogueRow(
        int ClothingArticleId,
        string Name,
        ClothingArticleKind Kind,
        ClothingCategory Category,
        ClothingSilhouette Silhouette,
        int FromPriceCents,
        bool IsPersonalisable,
        int? FrontPhotoId,
        DateTimeOffset? FrontPhotoRenderedAt,
        List<ClothingColourSummary> Colours,
        List<ClothingGroupSummary> ForGroups
    );

    private sealed record ShopArticleRow(
        int ClothingArticleId,
        string Name,
        ClothingArticleKind Kind,
        ClothingCategory Category,
        ClothingSilhouette Silhouette,
        int BasePriceCents,
        bool IsPersonalisable,
        int? FrontPhotoId,
        DateTimeOffset? FrontPhotoRenderedAt,
        int? BackPhotoId,
        DateTimeOffset? BackPhotoRenderedAt,
        List<ClothingGroupSummary> ForGroups,
        List<ClothingShopVariantSummary> Variants
    );
}
