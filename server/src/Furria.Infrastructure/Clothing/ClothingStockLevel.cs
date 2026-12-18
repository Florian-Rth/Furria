using System.Diagnostics.Contracts;

namespace Furria.Infrastructure.Clothing;

public sealed record ClothingStockLevel(int OnHand, int Reserved, int Waiting, int InBatch)
{
    public int Free => FreeOf(OnHand, Reserved);

    [Pure]
    public static int FreeOf(int onHand, int reserved) => Math.Max(0, onHand - reserved);
}
