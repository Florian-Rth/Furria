using Furria.Core.LiveDirection;

namespace Furria.Application.LiveDirection;

public sealed record LiveWaitingPushDetails
{
    public required LivePushKind Kind { get; init; }

    public required int ActId { get; init; }

    public required string ActName { get; init; }

    public required string? GroupName { get; init; }

    public required DateTimeOffset DueAt { get; init; }
}
