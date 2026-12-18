namespace Furria.Application.Clothing;

public sealed record ClothingBatchVariantSummary
{
    public required int ClothingVariantId { get; init; }

    public required int ClothingArticleId { get; init; }

    public required string ArticleName { get; init; }

    public required string ColourName { get; init; }

    public required string ColourHex { get; init; }

    public required string Size { get; init; }

    public required bool IsActive { get; init; }

    public required int LineCount { get; init; }

    public required int OpenLineCount { get; init; }

    public required int StockQuantity { get; init; }

    public required int Total { get; init; }

    public required int ReceivedQuantity { get; init; }
}
