namespace Furria.Application.Studio;

public sealed record HoldSpotsCommand
{
    public required int ActId { get; init; }

    public required IReadOnlyList<int?> HolderIds { get; init; }
}
