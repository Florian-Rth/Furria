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
    private static readonly IReadOnlyList<PlotFont> PlotFonts = Enum.GetValues<PlotFont>();

    private readonly AppDbContext _dbContext;
    private readonly MediaPictures _pictures;
    private readonly ClothingStockLedger _stockLedger;
    private readonly ClothingBatches _batches;
    private readonly ClothingSettingsService _settings;
    private readonly PrintLogoService _printLogos;
    private readonly TimeProvider _timeProvider;

    public ClothingCatalogueService(
        AppDbContext dbContext,
        MediaPictures pictures,
        ClothingStockLedger stockLedger,
        ClothingBatches batches,
        ClothingSettingsService settings,
        PrintLogoService printLogos,
        TimeProvider timeProvider
    )
    {
        _dbContext = dbContext;
        _pictures = pictures;
        _stockLedger = stockLedger;
        _batches = batches;
        _settings = settings;
        _printLogos = printLogos;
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
        var collecting = await _batches.CollectingAsync(_timeProvider.GetUtcNow(), ct);
        var batch =
            collecting?.ClothingArticleIds.Contains(clothingArticleId) == true ? collecting : null;
        var personalisation = row.IsPersonalisable
            ? await PersonalisationOfAsync(clothingArticleId, groupIds, ct)
            : ShopPersonalisation.None;
        var isPersonalisationOffered =
            row.IsPersonalisable && await _settings.PrintRateCentsPerCmAsync(ct) > 0;
        return ShopDetailsOf(
            row,
            levels,
            holdsOpenLoan,
            batch,
            personalisation,
            isPersonalisationOffered
        );
    }

    private async Task<ShopPersonalisation> PersonalisationOfAsync(
        int clothingArticleId,
        List<int> groupIds,
        CancellationToken ct
    )
    {
        var areas = await PrintAreaService.AreasOfAsync(_dbContext, clothingArticleId, ct);
        var placements = areas.Select(area => area.Placement).ToList();
        var templates = await _dbContext
            .PrintTemplates.AsNoTracking()
            .Where(template =>
                template.IsActive
                && template.Slots.Any()
                && template.Slots.All(slot =>
                    placements.Contains(slot.Placement)
                    && slot.Foil!.IsInStock
                    && slot.Foil.RetiredAt == null
                )
            )
            .OrderBy(template => template.SortOrder)
            .ThenBy(template => template.Id)
            .Select(PrintTemplateService.SummaryOf)
            .ToListAsync(ct);
        var foils = await _dbContext
            .PlotFoils.AsNoTracking()
            .Where(foil => foil.IsInStock && foil.RetiredAt == null)
            .OrderBy(foil => foil.SortOrder)
            .ThenBy(foil => foil.Id)
            .Select(foil => new ClothingShopFoilSummary
            {
                PlotFoilId = foil.Id,
                Name = foil.Name,
                ColourHex = foil.ColourHex,
                Material = foil.Material,
            })
            .ToListAsync(ct);
        var ownGroups = await _dbContext
            .Groups.AsNoTracking()
            .Where(group => groupIds.Contains(group.Id))
            .OrderBy(group => group.Name)
            .Select(group => new ClothingGroupSummary { GroupId = group.Id, Name = group.Name })
            .ToListAsync(ct);
        return new ShopPersonalisation(
            areas,
            templates,
            await _printLogos.FixedLogosOfAsync(templates, ct),
            ownGroups,
            foils,
            PlotFonts
        );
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
        bool holdsOpenLoan,
        CollectingBatch? batch,
        ShopPersonalisation personalisation,
        bool isPersonalisationOffered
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
            IsPersonalisationOffered = isPersonalisationOffered,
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
            Batch = batch is null
                ? null
                : new ClothingShopBatchFact
                {
                    OrderDeadline = batch.OrderDeadline,
                    ExpectedDeliveryText = batch.ExpectedDeliveryText,
                },
            Variants =
            [
                .. row.Variants.Select(variant =>
                    ShopVariantOf(variant, levels, batch is not null)
                ),
            ],
            PrintAreas = personalisation.PrintAreas,
            Templates = personalisation.Templates,
            FixedLogos = personalisation.FixedLogos,
            OwnGroups = personalisation.OwnGroups,
            Foils = personalisation.Foils,
            PlotFonts = personalisation.PlotFonts,
        };

    [Pure]
    private static ClothingShopVariantSummary ShopVariantOf(
        ShopVariantRow variant,
        IReadOnlyDictionary<int, ClothingStockLevel> levels,
        bool isInBatch
    ) =>
        new()
        {
            ClothingVariantId = variant.ClothingVariantId,
            ColourName = variant.ColourName,
            ColourHex = variant.ColourHex,
            Size = variant.Size,
            SurchargeCents = variant.SurchargeCents,
            PriceCents = variant.PriceCents,
            Availability = AvailabilityOf(levels[variant.ClothingVariantId].Free, isInBatch),
        };

    [Pure]
    private static ClothingAvailability AvailabilityOf(int free, bool isInBatch)
    {
        if (isInBatch)
            return ClothingAvailability.InBatch;

        return free > 0 ? ClothingAvailability.InStock : ClothingAvailability.NotInStock;
    }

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

    private sealed record ShopPersonalisation(
        IReadOnlyList<PrintAreaSummary> PrintAreas,
        IReadOnlyList<PrintTemplateSummary> Templates,
        IReadOnlyList<PrintLogoSummary> FixedLogos,
        IReadOnlyList<ClothingGroupSummary> OwnGroups,
        IReadOnlyList<ClothingShopFoilSummary> Foils,
        IReadOnlyList<PlotFont> PlotFonts
    )
    {
        internal static readonly ShopPersonalisation None = new([], [], [], [], [], []);
    }
}
