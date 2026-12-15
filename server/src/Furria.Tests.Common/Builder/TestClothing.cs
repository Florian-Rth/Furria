namespace Furria.Tests.Common.Builder;

public sealed class TestClothing
{
    public AliasRegistry<int> Articles { get; }

    public AliasRegistry<int> Variants { get; }

    public AliasRegistry<int> Orders { get; }

    public AliasRegistry<int> Lines { get; }

    public AliasRegistry<int> Payments { get; }

    public AliasRegistry<int> Loans { get; }

    public AliasRegistry<int> Batches { get; }

    internal TestClothing(SeededClothing seeded)
    {
        Articles = new AliasRegistry<int>("ClothingArticle", seeded.ArticleIds);
        Variants = new AliasRegistry<int>("ClothingVariant", seeded.VariantIds);
        Orders = new AliasRegistry<int>("ClothingOrder", seeded.OrderIds);
        Lines = new AliasRegistry<int>("ClothingOrderLine", seeded.LineIds);
        Payments = new AliasRegistry<int>("ClothingPayment", seeded.PaymentIds);
        Loans = new AliasRegistry<int>("ClothingLoan", seeded.LoanIds);
        Batches = new AliasRegistry<int>("ClothingBatch", seeded.BatchIds);
    }
}
