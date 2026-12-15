using Furria.Core.Clothing;
using Furria.Infrastructure.Persistence;

namespace Furria.Tests.Common.Builder;

internal static class ClothingSeedMaterializer
{
    internal static async Task<SeededClothing> InsertAsync(
        AppDbContext dbContext,
        ClothingSeedBuilder recorded,
        IReadOnlyDictionary<string, int> groupIds,
        CancellationToken ct
    )
    {
        var articles = new Dictionary<string, ClothingArticle>(StringComparer.Ordinal);
        for (var index = 0; index < recorded.Articles.Count; index++)
        {
            var intent = recorded.Articles[index];
            articles.Add(intent.Alias, NewArticle(intent, index + 1, groupIds));
        }
        dbContext.ClothingArticles.AddRange(articles.Values);

        var variants = new Dictionary<string, ClothingVariant>(StringComparer.Ordinal);
        for (var index = 0; index < recorded.Variants.Count; index++)
        {
            var intent = recorded.Variants[index];
            variants.Add(intent.Alias, NewVariant(intent, index + 1, articles));
        }
        dbContext.ClothingVariants.AddRange(variants.Values);

        await dbContext.SaveChangesAsync(ct);

        return new SeededClothing(
            articles.ToDictionary(entry => entry.Key, entry => entry.Value.Id),
            variants.ToDictionary(entry => entry.Key, entry => entry.Value.Id)
        );
    }

    private static ClothingArticle NewArticle(
        ClothingSeedBuilder.ClothingArticleIntent intent,
        int sortOrder,
        IReadOnlyDictionary<string, int> groupIds
    ) =>
        new()
        {
            Name = intent.Name,
            Kind = intent.Kind,
            Category = intent.Category,
            BasePriceCents = intent.BasePriceCents,
            Silhouette = intent.Silhouette,
            IsPersonalisable = intent.IsPersonalisable,
            Audience =
                intent.GroupAliases.Count == 0
                    ? ClothingAudience.AllMembers
                    : ClothingAudience.Groups,
            SortOrder = sortOrder,
            ArchivedAt = intent.ArchivedAt,
            Groups =
            [
                .. intent.GroupAliases.Select(alias => new ClothingArticleGroup
                {
                    GroupId = SeedAliases.RequireId(groupIds, alias, "Group"),
                }),
            ],
        };

    private static ClothingVariant NewVariant(
        ClothingSeedBuilder.ClothingVariantIntent intent,
        int sortOrder,
        IReadOnlyDictionary<string, ClothingArticle> articles
    ) =>
        new()
        {
            Article = articles.TryGetValue(intent.ArticleAlias, out var article)
                ? article
                : throw new KeyNotFoundException(
                    $"Unknown ClothingArticle alias \"{intent.ArticleAlias}\"."
                ),
            ColourName = intent.ColourName,
            ColourHex = intent.ColourHex,
            Size = intent.Size,
            SurchargeCents = intent.SurchargeCents,
            IsActive = intent.IsActive,
            SortOrder = sortOrder,
        };
}
