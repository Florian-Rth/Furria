using Furria.Application.RunningOrders;

namespace Furria.Application.LiveDirection;

public sealed record LiveDirectionReviewDetails
{
    public required IReadOnlyList<RunningOrderRuleDetails> Rules { get; init; }

    public required IReadOnlyList<RunningOrderActWishDetails> ActWishes { get; init; }

    public required IReadOnlyList<RunningOrderSpreadKindDetails> SpreadKinds { get; init; }

    public required IReadOnlyList<LiveDirectionFindingDetails> Findings { get; init; }
}
