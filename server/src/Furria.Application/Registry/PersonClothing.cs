namespace Furria.Application.Registry;

public sealed record PersonClothing
{
    public required IReadOnlyList<PersonClothingLoan> OpenLoans { get; init; }

    public required IReadOnlyList<PersonClothingLine> OpenLines { get; init; }
}
