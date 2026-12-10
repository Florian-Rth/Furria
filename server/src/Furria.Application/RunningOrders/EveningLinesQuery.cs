namespace Furria.Application.RunningOrders;

public sealed record EveningLinesQuery
{
    public required int EventId { get; init; }

    public required IReadOnlyList<int> Order { get; init; }

    public required int? ViewerPersonId { get; init; }
}
