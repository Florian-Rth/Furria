using System.Diagnostics.Contracts;
using Furria.Application.Clothing;
using Furria.Core.Clothing;
using Furria.Core.Media;
using Furria.Infrastructure.Media;
using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.Clothing;

public sealed class ClothingCatalogueService
{
    private readonly AppDbContext _dbContext;
    private readonly MediaPictures _pictures;
    private readonly ClothingStockLedger _stockLedger;
    private readonly TimeProvider _timeProvider;

    public ClothingCatalogueService(
        AppDbContext dbContext,
        MediaPictures pictures,
        ClothingStockLedger stockLedger,
        TimeProvider timeProvider
    )
    {
        _dbContext = dbContext;
        _pictures = pictures;
        _stockLedger = stockLedger;
        _timeProvider = timeProvider;
    }

    public async Task<IReadOnlyList<ClothingCatalogueArticleSummary>> CatalogueAsync(
        int? personId,
        CancellationToken ct
    )
    {
        var groupIds = await ClothingAudiences.GroupIdsOfAsync(
            _dbContext,
            personId,
            _timeProvider,
            ct
        );
        var rows = await _dbContext
            .ClothingArticles.AsNoTracking()
            .Where(ClothingAudiences.ShownTo(groupIds))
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
        var groupIds = await ClothingAudiences.GroupIdsOfAsync(
            _dbContext,
            personId,
            _timeProvider,
            ct
        );
        var row = await _dbContext
            .ClothingArticles.AsNoTracking()
            .Where(article => article.Id == clothingArticleId)
            .Where(ClothingAudiences.ShownTo(groupIds))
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
                    .Select(variant => new ShopVariantRow(
                        variant.Id,
                        variant.ColourName,
                        variant.ColourHex,
                        variant.Size,
                        variant.SurchargeCents,
                        article.BasePriceCents + variant.SurchargeCents
                    ))
                    .ToList()
            ))
            .SingleOrDefaultAsync(ct);

        if (row is null)
            return null;

        var levels = await _stockLedger.LevelsAsync(
            [.. row.Variants.Select(variant => variant.ClothingVariantId)],
            ct
        );
        var holdsOpenLoan =
            personId is not null
            && await _dbContext.ClothingLoans.AnyAsync(
                loan =>
                    loan.PersonId == personId
                    && loan.EndedOn == null
                    && loan.Variant!.ClothingArticleId == clothingArticleId,
                ct
            );
        return ShopDetailsOf(row, levels, holdsOpenLoan);
    }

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

    private ClothingShopArticleDetails ShopDetailsOf(
        ShopArticleRow row,
        IReadOnlyDictionary<int, ClothingStockLevel> levels,
        bool holdsOpenLoan
    ) =>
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
            HoldsOpenLoan = holdsOpenLoan,
            Variants = [.. row.Variants.Select(variant => ShopVariantOf(variant, levels))],
        };

    [Pure]
    private static ClothingShopVariantSummary ShopVariantOf(
        ShopVariantRow variant,
        IReadOnlyDictionary<int, ClothingStockLevel> levels
    ) =>
        new()
        {
            ClothingVariantId = variant.ClothingVariantId,
            ColourName = variant.ColourName,
            ColourHex = variant.ColourHex,
            Size = variant.Size,
            SurchargeCents = variant.SurchargeCents,
            PriceCents = variant.PriceCents,
            Availability =
                levels[variant.ClothingVariantId].Free > 0
                    ? ClothingAvailability.InStock
                    : ClothingAvailability.NotInStock,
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
        List<ShopVariantRow> Variants
    );

    private sealed record ShopVariantRow(
        int ClothingVariantId,
        string ColourName,
        string ColourHex,
        string Size,
        int SurchargeCents,
        int PriceCents
    );
}
