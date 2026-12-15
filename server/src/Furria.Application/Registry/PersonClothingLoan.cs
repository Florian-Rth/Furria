namespace Furria.Application.Registry;

public sealed record PersonClothingLoan
{
    public required int ClothingLoanId { get; init; }

    public required string ArticleName { get; init; }

    public required string ColourName { get; init; }

    public required string Size { get; init; }

    public required DateOnly SinceOn { get; init; }
}
