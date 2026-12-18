namespace Furria.Application.Clothing;

public sealed record ClothingLoanQuery
{
    public required int? GroupId { get; init; }

    public required bool ToTakeBackOnly { get; init; }

    public required ClothingLoanCursor? After { get; init; }

    public required int Limit { get; init; }
}
