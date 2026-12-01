namespace Furria.Application.RunningOrders;

public sealed record ActFactsCommand
{
    public required string Name { get; init; }

    public required int? GroupId { get; init; }

    public required int? ActKindId { get; init; }

    public required int? SessionYear { get; init; }

    public required IReadOnlyList<ActWishInput> Wishes { get; init; }
}
