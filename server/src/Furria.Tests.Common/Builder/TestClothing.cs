namespace Furria.Tests.Common.Builder;

public sealed class TestClothing
{
    public AliasRegistry<int> Articles { get; }

    public AliasRegistry<int> Variants { get; }

    internal TestClothing(SeededClothing seeded)
    {
        Articles = new AliasRegistry<int>("ClothingArticle", seeded.ArticleIds);
        Variants = new AliasRegistry<int>("ClothingVariant", seeded.VariantIds);
    }
}
