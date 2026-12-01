namespace Furria.Application.RunningOrders;

public sealed record ActKindReference
{
    public required int ActKindId { get; init; }

    public required string Name { get; init; }
}
