using Furria.Core.RunningOrders;

namespace Furria.Application.RunningOrders;

public sealed record ActKindSummary
{
    public required int ActKindId { get; init; }

    public required string Name { get; init; }

    public required int? GroupKindId { get; init; }

    public required RuleStrength? Spread { get; init; }

    public required DateOnly? ArchivedOn { get; init; }
}
