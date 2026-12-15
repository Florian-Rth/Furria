using Furria.Core.Clothing;

namespace Furria.Application.Clothing;

public sealed record ClothingBatchSummary
{
    public required int ClothingBatchId { get; init; }

    public required string Title { get; init; }

    public required DateTimeOffset OrderDeadline { get; init; }

    public required string? ExpectedDeliveryText { get; init; }

    public required ClothingBatchState State { get; init; }

    public required bool IsClosed { get; init; }

    public required DateTimeOffset OpenedAt { get; init; }

    public required DateTimeOffset? OrderedAt { get; init; }

    public required DateTimeOffset? ArrivedAt { get; init; }

    public required DateTimeOffset? CancelledAt { get; init; }

    public required int ArticleCount { get; init; }

    public required int LineCount { get; init; }
}
