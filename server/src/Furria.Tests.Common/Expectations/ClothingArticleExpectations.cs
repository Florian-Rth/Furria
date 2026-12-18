using Furria.Core.Clothing;
using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace Furria.Tests.Common.Expectations;

public sealed class ClothingArticleExpectations
{
    private readonly Expected _expected;
    private readonly int _clothingArticleId;

    internal ClothingArticleExpectations(Expected expected, int clothingArticleId)
    {
        _expected = expected;
        _clothingArticleId = clothingArticleId;
    }

    public Expected ToRead(
        string name,
        ClothingArticleKind kind,
        ClothingCategory category,
        int basePriceCents,
        ClothingSilhouette silhouette,
        bool isPersonalisable
    ) =>
        _expected.Enqueue(
            async (dbContext, ct) =>
            {
                var article = await SingleAsync(dbContext, ct);
                Assert.Equal(
                    (name, kind, category, basePriceCents, silhouette, isPersonalisable),
                    (
                        article.Name,
                        article.Kind,
                        article.Category,
                        article.BasePriceCents,
                        article.Silhouette,
                        article.IsPersonalisable
                    )
                );
            }
        );

    public Expected ToBeShownTo(ClothingAudience audience, params int[] groupIds) =>
        _expected.Enqueue(
            async (dbContext, ct) =>
            {
                var article = await SingleAsync(dbContext, ct);
                var linked = await dbContext
                    .ClothingArticleGroups.AsNoTracking()
                    .Where(link => link.ClothingArticleId == _clothingArticleId)
                    .Select(link => link.GroupId)
                    .ToListAsync(ct);
                Assert.Equal(audience, article.Audience);
                Assert.Equal(groupIds.Order(), linked.Order());
            }
        );

    public Expected ToBeSortedAt(int sortOrder) =>
        _expected.Enqueue(
            async (dbContext, ct) =>
                Assert.Equal(sortOrder, (await SingleAsync(dbContext, ct)).SortOrder)
        );

    public Expected ToBeArchivedAt(DateTimeOffset archivedAt) =>
        _expected.Enqueue(
            async (dbContext, ct) =>
                Assert.Equal(archivedAt, (await SingleAsync(dbContext, ct)).ArchivedAt)
        );

    public Expected ToBeLive() =>
        _expected.Enqueue(
            async (dbContext, ct) => Assert.Null((await SingleAsync(dbContext, ct)).ArchivedAt)
        );

    public Expected ToShowPhotos(int? frontPhotoId, int? backPhotoId) =>
        _expected.Enqueue(
            async (dbContext, ct) =>
            {
                var article = await SingleAsync(dbContext, ct);
                Assert.Equal(
                    (frontPhotoId, backPhotoId),
                    (article.FrontPhotoId, article.BackPhotoId)
                );
            }
        );

    public Expected ToHaveVariants(
        params (
            string ColourName,
            string ColourHex,
            string Size,
            int SurchargeCents,
            bool IsActive
        )[] variants
    ) =>
        _expected.Enqueue(
            async (dbContext, ct) =>
            {
                var stored = await dbContext
                    .ClothingVariants.AsNoTracking()
                    .Where(variant => variant.ClothingArticleId == _clothingArticleId)
                    .OrderBy(variant => variant.SortOrder)
                    .Select(variant => new
                    {
                        variant.ColourName,
                        variant.ColourHex,
                        variant.Size,
                        variant.SurchargeCents,
                        variant.IsActive,
                    })
                    .ToListAsync(ct);
                Assert.Equal(
                    variants,
                    stored.Select(variant =>
                        (
                            variant.ColourName,
                            variant.ColourHex,
                            variant.Size,
                            variant.SurchargeCents,
                            variant.IsActive
                        )
                    )
                );
            }
        );

    public Expected ToKeepVariant(int clothingVariantId, string colourName, string size) =>
        _expected.Enqueue(
            async (dbContext, ct) =>
            {
                var variant = await dbContext
                    .ClothingVariants.AsNoTracking()
                    .SingleAsync(row => row.Id == clothingVariantId, ct);
                Assert.Equal(
                    (_clothingArticleId, colourName, size),
                    (variant.ClothingArticleId, variant.ColourName, variant.Size)
                );
            }
        );

    private Task<ClothingArticle> SingleAsync(AppDbContext dbContext, CancellationToken ct) =>
        dbContext
            .ClothingArticles.AsNoTracking()
            .SingleAsync(article => article.Id == _clothingArticleId, ct);
}
