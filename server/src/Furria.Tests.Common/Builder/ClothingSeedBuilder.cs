using Furria.Core.Clothing;

namespace Furria.Tests.Common.Builder;

public sealed class ClothingSeedBuilder
{
    public const int DefaultBasePriceCents = 35_00;
    public const string DefaultColourHex = "#1A1A1A";

    private readonly List<ClothingArticleIntent> _articles = [];
    private readonly List<ClothingVariantIntent> _variants = [];

    internal IReadOnlyList<ClothingArticleIntent> Articles => _articles;

    internal IReadOnlyList<ClothingVariantIntent> Variants => _variants;

    public ClothingSeedBuilder AddClothingArticle(
        string alias,
        string name,
        ClothingArticleKind kind = ClothingArticleKind.Sale,
        ClothingCategory category = ClothingCategory.Tops,
        int? basePriceCents = null,
        ClothingSilhouette silhouette = ClothingSilhouette.Hoodie,
        bool isPersonalisable = false,
        IReadOnlyList<string>? groupAliases = null,
        DateTimeOffset? archivedAt = null
    )
    {
        _articles.Add(
            new ClothingArticleIntent(
                alias,
                name,
                kind,
                category,
                basePriceCents ?? (kind == ClothingArticleKind.Loan ? 0 : DefaultBasePriceCents),
                silhouette,
                isPersonalisable,
                groupAliases ?? [],
                archivedAt
            )
        );
        return this;
    }

    public ClothingSeedBuilder AddClothingVariant(
        string alias,
        string articleAlias,
        string colourName,
        string size,
        string colourHex = DefaultColourHex,
        int surchargeCents = 0,
        bool isActive = true
    )
    {
        _variants.Add(
            new ClothingVariantIntent(
                alias,
                articleAlias,
                colourName,
                colourHex,
                size,
                surchargeCents,
                isActive
            )
        );
        return this;
    }

    internal sealed record ClothingArticleIntent(
        string Alias,
        string Name,
        ClothingArticleKind Kind,
        ClothingCategory Category,
        int BasePriceCents,
        ClothingSilhouette Silhouette,
        bool IsPersonalisable,
        IReadOnlyList<string> GroupAliases,
        DateTimeOffset? ArchivedAt
    );

    internal sealed record ClothingVariantIntent(
        string Alias,
        string ArticleAlias,
        string ColourName,
        string ColourHex,
        string Size,
        int SurchargeCents,
        bool IsActive
    );
}
