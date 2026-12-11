namespace Furria.Application.LiveDirection;

public sealed record CurrentLiveActDetails
{
    public required int ActId { get; init; }

    public required string Name { get; init; }

    public required bool IsOwn { get; init; }
}
