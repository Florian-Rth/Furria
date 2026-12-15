using Furria.Core.Clothing;

namespace Furria.Tests.Common.Builder;

public sealed class ClothingSeedBuilder
{
    public const int DefaultBasePriceCents = 35_00;
    public const string DefaultColourHex = "#1A1A1A";

    private readonly List<ClothingArticleIntent> _articles = [];
    private readonly List<ClothingVariantIntent> _variants = [];
    private readonly List<ClothingReceiptIntent> _receipts = [];
    private readonly List<ClothingOrderIntent> _orders = [];
    private readonly List<ClothingOrderLineIntent> _lines = [];

    internal IReadOnlyList<ClothingArticleIntent> Articles => _articles;

    internal IReadOnlyList<ClothingVariantIntent> Variants => _variants;

    internal IReadOnlyList<ClothingReceiptIntent> Receipts => _receipts;

    internal IReadOnlyList<ClothingOrderIntent> Orders => _orders;

    internal IReadOnlyList<ClothingOrderLineIntent> Lines => _lines;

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

    public ClothingSeedBuilder AddClothingReceipt(string variantAlias, int quantity)
    {
        _receipts.Add(new ClothingReceiptIntent(variantAlias, quantity));
        return this;
    }

    public ClothingSeedBuilder AddClothingOrder(
        string alias,
        string personAlias,
        DateTimeOffset placedAt
    )
    {
        _orders.Add(new ClothingOrderIntent(alias, personAlias, placedAt));
        return this;
    }

    public ClothingSeedBuilder AddClothingOrderLine(
        string alias,
        string orderAlias,
        string variantAlias,
        ClothingSupply supply = ClothingSupply.Stock,
        ClothingOrderLineState state = ClothingOrderLineState.Open
    )
    {
        _lines.Add(new ClothingOrderLineIntent(alias, orderAlias, variantAlias, supply, state));
        return this;
    }

    internal sealed record ClothingReceiptIntent(string VariantAlias, int Quantity);

    internal sealed record ClothingOrderIntent(
        string Alias,
        string PersonAlias,
        DateTimeOffset PlacedAt
    );

    internal sealed record ClothingOrderLineIntent(
        string Alias,
        string OrderAlias,
        string VariantAlias,
        ClothingSupply Supply,
        ClothingOrderLineState State
    );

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
