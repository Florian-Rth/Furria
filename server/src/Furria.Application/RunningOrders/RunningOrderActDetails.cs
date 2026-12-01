namespace Furria.Application.RunningOrders;

public sealed record RunningOrderActDetails
{
    public required int ActId { get; init; }

    public required string Name { get; init; }

    public required ActKindReference? ActKind { get; init; }

    public required ActGroupReference? Group { get; init; }

    public required IReadOnlyList<CastMember> Cast { get; init; }
}
