namespace Furria.Api.Endpoints.Clothing;

internal sealed record ClothingBatchFields(
    string Title,
    DateTimeOffset OrderDeadline,
    string? ExpectedDeliveryText,
    IReadOnlyList<int> ClothingArticleIds,
    IReadOnlyList<ClothingBatchQuantityDto> StockQuantities
);
