namespace Furria.Application.Clothing;

public sealed record ClothingLoanQuery
{
    public required int? GroupId { get; init; }

    public required bool ToTakeBackOnly { get; init; }
}
