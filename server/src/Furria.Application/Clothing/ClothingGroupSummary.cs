namespace Furria.Application.Clothing;

public sealed record ClothingGroupSummary
{
    public required int GroupId { get; init; }

    public required string Name { get; init; }
}
