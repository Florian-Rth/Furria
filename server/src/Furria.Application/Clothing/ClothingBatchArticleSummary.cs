namespace Furria.Application.Clothing;

public sealed record ClothingBatchArticleSummary
{
    public required int ClothingArticleId { get; init; }

    public required string Name { get; init; }

    public required bool IsArchived { get; init; }
}
