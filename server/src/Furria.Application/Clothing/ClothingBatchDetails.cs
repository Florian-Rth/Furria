namespace Furria.Application.Clothing;

public sealed record ClothingBatchDetails
{
    public required ClothingBatchSummary Batch { get; init; }

    public required IReadOnlyList<ClothingBatchArticleSummary> Articles { get; init; }

    public required IReadOnlyList<ClothingBatchVariantSummary> Variants { get; init; }

    public required int OpenDesignedLineCount { get; init; }
}
