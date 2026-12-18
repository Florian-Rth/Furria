using Furria.Core.LiveDirection;

namespace Furria.Infrastructure.LiveDirection;

internal sealed record LivePushNotice
{
    public required int LiveEveningId { get; init; }

    public required int EventId { get; init; }

    public required bool IsTrial { get; init; }

    public required LivePushKind Kind { get; init; }

    public required int? ActId { get; init; }

    public required string? ActName { get; init; }

    public required string EventTitle { get; init; }

    public required int? NumberNow { get; init; }
}
