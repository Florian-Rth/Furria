using System.Diagnostics.Contracts;

namespace Furria.Core.Clothing;

public static class ClothingOrderFilters
{
    [Pure]
    public static bool IsPagedHistory(this ClothingOrderFilter filter) =>
        filter is ClothingOrderFilter.HandedOut or ClothingOrderFilter.Cancelled;
}
