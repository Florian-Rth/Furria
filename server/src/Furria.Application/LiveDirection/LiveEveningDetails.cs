using Furria.Core.LiveDirection;

namespace Furria.Application.LiveDirection;

public sealed record LiveEveningDetails
{
    public required int LiveEveningId { get; init; }

    public required bool IsTrial { get; init; }

    public required LiveEveningPhase Phase { get; init; }

    public required int Version { get; init; }

    public required DateTimeOffset StartedAt { get; init; }

    public required DateTimeOffset? EndedAt { get; init; }
}
