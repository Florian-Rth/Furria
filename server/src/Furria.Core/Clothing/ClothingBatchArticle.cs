namespace Furria.Core.Clothing;

public sealed class ClothingBatchArticle
{
    public int ClothingBatchId { get; set; }

    public int ClothingArticleId { get; set; }

    public ClothingBatch? Batch { get; set; }

    public ClothingArticle? Article { get; set; }
}
