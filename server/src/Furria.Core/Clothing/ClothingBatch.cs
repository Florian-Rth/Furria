using System.Diagnostics.Contracts;

namespace Furria.Core.Clothing;

public sealed class ClothingBatch
{
    public const int TitleLength = 80;
    public const int ExpectedDeliveryLength = 60;
    public const int MaxArticles = 50;

    public int Id { get; set; }

    public string Title { get; set; } = string.Empty;

    public DateTimeOffset OrderDeadline { get; set; }

    public string? ExpectedDeliveryText { get; set; }

    public ClothingBatchState State { get; set; }

    public DateTimeOffset OpenedAt { get; set; }

    public DateTimeOffset? OrderedAt { get; set; }

    public DateTimeOffset? ArrivedAt { get; set; }

    public DateTimeOffset? CancelledAt { get; set; }

    public DateTimeOffset? DeadlinePushedAt { get; set; }

    public ICollection<ClothingBatchArticle> Articles { get; set; } = [];

    public ICollection<ClothingBatchStockQuantity> StockQuantities { get; set; } = [];

    public ICollection<ClothingBatchVariantOrder> VariantOrders { get; set; } = [];

    [Pure]
    public static bool HasBeenOrdered(ClothingBatchState state) =>
        state is ClothingBatchState.Ordered or ClothingBatchState.Arrived;

    [Pure]
    public static bool IsClosedAt(
        ClothingBatchState state,
        DateTimeOffset orderDeadline,
        DateTimeOffset now
    ) => state == ClothingBatchState.Open && now >= orderDeadline;
}
