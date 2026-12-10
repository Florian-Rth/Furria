using Furria.Core.LiveDirection;

namespace Furria.Application.LiveDirection;

public sealed record PublicLiveLineDetails
{
    public required int ActId { get; init; }

    public required string Name { get; init; }

    public required string? GroupName { get; init; }

    public required LiveLineState State { get; init; }
}
