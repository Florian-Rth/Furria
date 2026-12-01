using Furria.Core.RunningOrders;

namespace Furria.Application.RunningOrders;

public sealed record RunningOrderSpreadKindDetails
{
    public required int ActKindId { get; init; }

    public required string Name { get; init; }

    public required RuleStrength Spread { get; init; }

    public required bool IsPaused { get; init; }
}
