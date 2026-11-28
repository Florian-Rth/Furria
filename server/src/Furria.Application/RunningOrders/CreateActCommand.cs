namespace Furria.Application.RunningOrders;

public sealed record CreateActCommand
{
    public required ActFactsCommand Facts { get; init; }

    public required IReadOnlyList<int> SpotHolderIds { get; init; }
}
