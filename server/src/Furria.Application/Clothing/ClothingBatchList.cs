namespace Furria.Application.Clothing;

public sealed record ClothingBatchList
{
    public required ClothingBatchSummary? Open { get; init; }

    public required IReadOnlyList<ClothingBatchSummary> History { get; init; }
}
