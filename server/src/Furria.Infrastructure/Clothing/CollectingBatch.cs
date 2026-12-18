namespace Furria.Infrastructure.Clothing;

public sealed record CollectingBatch(
    int ClothingBatchId,
    string Title,
    DateTimeOffset OrderDeadline,
    string? ExpectedDeliveryText,
    IReadOnlySet<int> ClothingArticleIds
);
