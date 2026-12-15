using System.Diagnostics.Contracts;
using Furria.Application.Clothing;
using Furria.Application.Media;
using Furria.Application.Results;
using Furria.Core.Clothing;
using Furria.Core.Media;
using Furria.Infrastructure.Media;
using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.Clothing;

public sealed class ClothingArticleService
{
    private const string DeferVariantIdentity =
        "SET CONSTRAINTS uq_clothing_variant_identity DEFERRED";

    private readonly AppDbContext _dbContext;
    private readonly MediaPictures _pictures;
    private readonly TimeProvider _timeProvider;

    public ClothingArticleService(
        AppDbContext dbContext,
        MediaPictures pictures,
        TimeProvider timeProvider
    )
    {
        _dbContext = dbContext;
        _pictures = pictures;
        _timeProvider = timeProvider;
    }

    public async Task<IReadOnlyList<ManagedClothingArticleSummary>> ManagedArticlesAsync(
        CancellationToken ct
    )
    {
        var rows = await _dbContext
            .ClothingArticles.AsNoTracking()
            .OrderBy(article => article.ArchivedAt != null)
            .ThenBy(article => article.SortOrder)
            .ThenBy(article => article.Id)
            .Select(article => new ManagedSummaryRow(
                article.Id,
                article.Name,
                article.Kind,
                article.Category,
                article.Silhouette,
                article.BasePriceCents,
                article.Audience,
                article
                    .Groups.OrderBy(link => link.Group!.Name)
                    .Select(link => new ClothingGroupSummary
                    {
                        GroupId = link.GroupId,
                        Name = link.Group!.Name,
                    })
                    .ToList(),
                article.FrontPhotoId,
                article.FrontPhoto == null ? null : article.FrontPhoto.RenderedAt,
                article.Variants.Count,
                article.Variants.Count(variant => variant.IsActive),
                article.ArchivedAt
            ))
            .ToListAsync(ct);

        return [.. rows.Select(SummaryOf)];
    }

    public async Task<ManagedClothingArticleDetails?> ManagedArticleAsync(
        int clothingArticleId,
        CancellationToken ct
    )
    {
        var row = await _dbContext
            .ClothingArticles.AsNoTracking()
            .Where(article => article.Id == clothingArticleId)
            .Select(article => new ManagedDetailsRow(
                article.Id,
                article.Name,
                article.Kind,
                article.Category,
                article.BasePriceCents,
                article.Silhouette,
                article.IsPersonalisable,
                article.Audience,
                article
                    .Groups.OrderBy(link => link.Group!.Name)
                    .Select(link => new ClothingGroupSummary
                    {
                        GroupId = link.GroupId,
                        Name = link.Group!.Name,
                    })
                    .ToList(),
                article.FrontPhoto == null
                    ? null
                    : new MediaPictureRow(
                        article.FrontPhoto.Id,
                        article.FrontPhoto.State,
                        article.FrontPhoto.RenderedAt,
                        article.FrontPhoto.Crop
                    ),
                article.BackPhoto == null
                    ? null
                    : new MediaPictureRow(
                        article.BackPhoto.Id,
                        article.BackPhoto.State,
                        article.BackPhoto.RenderedAt,
                        article.BackPhoto.Crop
                    ),
                article
                    .Variants.OrderBy(variant => variant.SortOrder)
                    .ThenBy(variant => variant.Id)
                    .Select(variant => new ManagedClothingVariantDetails
                    {
                        ClothingVariantId = variant.Id,
                        ColourName = variant.ColourName,
                        ColourHex = variant.ColourHex,
                        Size = variant.Size,
                        SurchargeCents = variant.SurchargeCents,
                        IsActive = variant.IsActive,
                    })
                    .ToList(),
                article.ArchivedAt
            ))
            .SingleOrDefaultAsync(ct);
        if (row is null)
            return null;

        var stalledIds = await _dbContext.StalledAmongAsync(
            [row.FrontPhoto, row.BackPhoto],
            _timeProvider.GetUtcNow(),
            ct
        );
        return DetailsOf(row, stalledIds);
    }

    public async Task<Result<int>> CreateAsync(
        ClothingArticleSettings settings,
        CancellationToken ct
    )
    {
        var groups = await GroupsCheckAsync(settings.GroupIds, [], ct);
        if (!groups.IsSuccess)
            return Result<int>.Carrying(groups);

        var article = new ClothingArticle { SortOrder = await NextSortOrderAsync(ct) };
        Apply(article, settings);
        _dbContext.ClothingArticles.Add(article);
        await _dbContext.SaveChangesAsync(ct);

        return Result<int>.Success(article.Id);
    }

    public async Task<Result> UpdateAsync(
        ClothingArticleUpdateCommand command,
        CancellationToken ct
    )
    {
        await using var transaction = await _dbContext.Database.BeginTransactionAsync(ct);
        var article = await LockedArticleAsync(command.ClothingArticleId, ct);
        var editable = EditableCheck(article);
        if (!editable.IsSuccess)
            return editable;

        var groups = await GroupsCheckAsync(
            command.Settings.GroupIds,
            [.. article!.Groups.Select(link => link.GroupId)],
            ct
        );
        if (!groups.IsSuccess)
            return groups;

        if (
            command.Settings.Kind == ClothingArticleKind.Loan
            && await HasSurchargedVariantsAsync(article.Id, ct)
        )
            return Result.Conflict(ClothingMessages.SurchargedVariants);

        Apply(article, command.Settings);
        await _dbContext.SaveChangesAsync(ct);
        await transaction.CommitAsync(ct);
        return Result.Success();
    }

    public async Task<Result> ArchiveAsync(int clothingArticleId, CancellationToken ct)
    {
        await using var transaction = await _dbContext.Database.BeginTransactionAsync(ct);
        var article = await LockedArticleAsync(clothingArticleId, ct);
        if (article is null)
            return Result.NotFound(ClothingMessages.UnknownArticle);
        if (article.ArchivedAt is not null)
            return Result.Conflict(ClothingMessages.AlreadyArchived);

        article.ArchivedAt = _timeProvider.GetUtcNow();
        await _dbContext.SaveChangesAsync(ct);
        await transaction.CommitAsync(ct);
        return Result.Success();
    }

    public async Task<Result> ReplaceVariantsAsync(
        ClothingVariantsCommand command,
        CancellationToken ct
    )
    {
        await using var transaction = await _dbContext.Database.BeginTransactionAsync(ct);
        var article = await LockedArticleAsync(command.ClothingArticleId, ct);
        var editable = EditableCheck(article);
        if (!editable.IsSuccess)
            return editable;

        if (
            article!.Kind == ClothingArticleKind.Loan
            && command.Variants.Any(variant => variant.SurchargeCents != 0)
        )
            return Result.Validation(ClothingMessages.LoanSurcharge);

        var existing = await _dbContext
            .ClothingVariants.Where(variant => variant.ClothingArticleId == article.Id)
            .ToDictionaryAsync(variant => variant.Id, ct);
        if (
            command.Variants.Any(variant =>
                variant.ClothingVariantId is { } id && !existing.ContainsKey(id)
            )
        )
            return Result.NotFound(ClothingMessages.UnknownVariant);

        await _dbContext.Database.ExecuteSqlRawAsync(DeferVariantIdentity, ct);
        _dbContext.ClothingVariants.RemoveRange(
            existing.Values.Where(variant => !IsKept(variant, command.Variants))
        );
        for (var index = 0; index < command.Variants.Count; index++)
            Place(article.Id, command.Variants[index], index + 1, existing);

        await _dbContext.SaveChangesAsync(ct);
        await transaction.CommitAsync(ct);
        return Result.Success();
    }

    public async Task<Result> PhotosEditableAsync(int clothingArticleId, CancellationToken ct)
    {
        var isArchived = await _dbContext
            .ClothingArticles.Where(article => article.Id == clothingArticleId)
            .Select(article => (bool?)(article.ArchivedAt != null))
            .SingleOrDefaultAsync(ct);

        return isArchived switch
        {
            null => Result.NotFound(ClothingMessages.UnknownArticle),
            true => Result.Conflict(ClothingMessages.ArchivedArticle),
            false => Result.Success(),
        };
    }

    private void Place(
        int clothingArticleId,
        ClothingVariantSettings settings,
        int sortOrder,
        IReadOnlyDictionary<int, ClothingVariant> existing
    )
    {
        var variant = settings.ClothingVariantId is { } id
            ? existing[id]
            : _dbContext
                .ClothingVariants.Add(new ClothingVariant { ClothingArticleId = clothingArticleId })
                .Entity;

        variant.ColourName = settings.ColourName;
        variant.ColourHex = settings.ColourHex;
        variant.Size = settings.Size;
        variant.SurchargeCents = settings.SurchargeCents;
        variant.IsActive = settings.IsActive;
        variant.SortOrder = sortOrder;
    }

    private Task<ClothingArticle?> LockedArticleAsync(
        int clothingArticleId,
        CancellationToken ct
    ) =>
        _dbContext
            .ClothingArticles.FromSql(
                $"SELECT * FROM clothing_article WHERE id = {clothingArticleId} FOR UPDATE"
            )
            .Include(article => article.Groups)
            .SingleOrDefaultAsync(ct);

    private async Task<Result> GroupsCheckAsync(
        IReadOnlyList<int> groupIds,
        IReadOnlyCollection<int> heldGroupIds,
        CancellationToken ct
    )
    {
        var groups = await _dbContext
            .Groups.AsNoTracking()
            .Where(group => groupIds.Contains(group.Id))
            .Select(group => new { group.Id, IsArchived = group.ArchivedOn != null })
            .ToListAsync(ct);
        if (groups.Count != groupIds.Distinct().Count())
            return Result.NotFound(ClothingMessages.UnknownGroup);

        return groups.Any(group => group.IsArchived && !heldGroupIds.Contains(group.Id))
            ? Result.Conflict(ClothingMessages.ArchivedGroup)
            : Result.Success();
    }

    private Task<bool> HasSurchargedVariantsAsync(int clothingArticleId, CancellationToken ct) =>
        _dbContext.ClothingVariants.AnyAsync(
            variant => variant.ClothingArticleId == clothingArticleId && variant.SurchargeCents > 0,
            ct
        );

    private async Task<int> NextSortOrderAsync(CancellationToken ct) =>
        (await _dbContext.ClothingArticles.MaxAsync(article => (int?)article.SortOrder, ct) ?? 0)
        + 1;

    private ManagedClothingArticleSummary SummaryOf(ManagedSummaryRow row) =>
        new()
        {
            ClothingArticleId = row.ClothingArticleId,
            Name = row.Name,
            Kind = row.Kind,
            Category = row.Category,
            Silhouette = row.Silhouette,
            BasePriceCents = row.BasePriceCents,
            Audience = row.Audience,
            Groups = row.Groups,
            FrontPhoto = _pictures.Of(
                MediaOwner.ClothingArticlePhoto(row.ClothingArticleId, ClothingPhotoSide.Front),
                row.FrontPhotoId,
                row.FrontPhotoRenderedAt
            ),
            VariantCount = row.VariantCount,
            ActiveVariantCount = row.ActiveVariantCount,
            ArchivedAt = row.ArchivedAt,
        };

    private ManagedClothingArticleDetails DetailsOf(
        ManagedDetailsRow row,
        IReadOnlySet<int> stalledIds
    ) =>
        new()
        {
            ClothingArticleId = row.ClothingArticleId,
            Name = row.Name,
            Kind = row.Kind,
            Category = row.Category,
            BasePriceCents = row.BasePriceCents,
            Silhouette = row.Silhouette,
            IsPersonalisable = row.IsPersonalisable,
            Audience = row.Audience,
            Groups = row.Groups,
            FrontPhoto = EditingOf(row, ClothingPhotoSide.Front, row.FrontPhoto, stalledIds),
            BackPhoto = EditingOf(row, ClothingPhotoSide.Back, row.BackPhoto, stalledIds),
            Variants = row.Variants,
            ArchivedAt = row.ArchivedAt,
        };

    private PictureEditingDetails? EditingOf(
        ManagedDetailsRow row,
        ClothingPhotoSide side,
        MediaPictureRow? photo,
        IReadOnlySet<int> stalledIds
    ) =>
        photo is null
            ? null
            : _pictures.EditingOf(
                MediaOwner.ClothingArticlePhoto(row.ClothingArticleId, side),
                photo,
                stalledIds
            );

    [Pure]
    private static Result EditableCheck(ClothingArticle? article) =>
        article switch
        {
            null => Result.NotFound(ClothingMessages.UnknownArticle),
            { ArchivedAt: not null } => Result.Conflict(ClothingMessages.ArchivedArticle),
            _ => Result.Success(),
        };

    [Pure]
    private static bool IsKept(
        ClothingVariant variant,
        IEnumerable<ClothingVariantSettings> kept
    ) => kept.Any(settings => settings.ClothingVariantId == variant.Id);

    private static void Apply(ClothingArticle article, ClothingArticleSettings settings)
    {
        article.Name = settings.Name;
        article.Kind = settings.Kind;
        article.Category = settings.Category;
        article.BasePriceCents = settings.BasePriceCents;
        article.Silhouette = settings.Silhouette;
        article.IsPersonalisable = settings.IsPersonalisable;
        article.Audience = settings.Audience;
        ApplyGroups(article, settings.GroupIds);
    }

    private static void ApplyGroups(ClothingArticle article, IReadOnlyList<int> groupIds)
    {
        foreach (
            var dropped in article.Groups.Where(link => !groupIds.Contains(link.GroupId)).ToList()
        )
            article.Groups.Remove(dropped);

        foreach (var added in groupIds.Distinct().Where(id => !IsLinked(article, id)).ToList())
            article.Groups.Add(new ClothingArticleGroup { GroupId = added });
    }

    [Pure]
    private static bool IsLinked(ClothingArticle article, int groupId) =>
        article.Groups.Any(link => link.GroupId == groupId);

    private sealed record ManagedSummaryRow(
        int ClothingArticleId,
        string Name,
        ClothingArticleKind Kind,
        ClothingCategory Category,
        ClothingSilhouette Silhouette,
        int BasePriceCents,
        ClothingAudience Audience,
        List<ClothingGroupSummary> Groups,
        int? FrontPhotoId,
        DateTimeOffset? FrontPhotoRenderedAt,
        int VariantCount,
        int ActiveVariantCount,
        DateTimeOffset? ArchivedAt
    );

    private sealed record ManagedDetailsRow(
        int ClothingArticleId,
        string Name,
        ClothingArticleKind Kind,
        ClothingCategory Category,
        int BasePriceCents,
        ClothingSilhouette Silhouette,
        bool IsPersonalisable,
        ClothingAudience Audience,
        List<ClothingGroupSummary> Groups,
        MediaPictureRow? FrontPhoto,
        MediaPictureRow? BackPhoto,
        List<ManagedClothingVariantDetails> Variants,
        DateTimeOffset? ArchivedAt
    );
}
