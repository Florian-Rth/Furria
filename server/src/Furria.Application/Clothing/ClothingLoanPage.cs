namespace Furria.Application.Clothing;

public sealed record ClothingLoanPage
{
    public required IReadOnlyList<ClothingLoanSummary> Loans { get; init; }

    public required ClothingLoanCursor? Next { get; init; }
}
