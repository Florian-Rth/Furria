using Furria.Core.LiveDirection;

namespace Furria.Application.LiveDirection;

public sealed record CurrentLiveEveningDetails
{
    public required int EventId { get; init; }

    public required string Title { get; init; }

    public required bool IsTrial { get; init; }

    public required LiveEveningPhase Phase { get; init; }

    public required CurrentLiveActDetails? OnStage { get; init; }

    public required CurrentLiveActDetails? Next { get; init; }
}
