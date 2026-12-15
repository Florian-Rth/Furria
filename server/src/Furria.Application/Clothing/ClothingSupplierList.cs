namespace Furria.Application.Clothing;

public sealed record ClothingSupplierList
{
    public required int ClothingBatchId { get; init; }

    public required string Title { get; init; }

    public required DateTimeOffset OrderDeadline { get; init; }

    public required IReadOnlyList<ClothingBatchVariantSummary> Rows { get; init; }

    public required int Total { get; init; }
}
