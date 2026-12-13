using Furria.Core.LiveDirection;

namespace Furria.Application.LiveDirection;

public sealed record PublicLiveEveningDetails
{
    public required int EventId { get; init; }

    public required string Title { get; init; }

    public required DateTimeOffset StartsAt { get; init; }

    public required string EventPath { get; init; }

    public required bool IsTrial { get; init; }

    public required LiveEveningPhase? Phase { get; init; }

    public required int? Version { get; init; }

    public required IReadOnlyList<PublicLiveLineDetails> Lines { get; init; }

    public bool Equals(PublicLiveEveningDetails? other) =>
        other is not null
        && EventId == other.EventId
        && Title == other.Title
        && StartsAt == other.StartsAt
        && EventPath == other.EventPath
        && IsTrial == other.IsTrial
        && Phase == other.Phase
        && Version == other.Version
        && Lines.SequenceEqual(other.Lines);

    public override int GetHashCode() => HashCode.Combine(EventId, Phase, Version, Lines.Count);
}
