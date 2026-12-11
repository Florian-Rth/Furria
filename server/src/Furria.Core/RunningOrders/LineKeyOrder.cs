namespace Furria.Core.RunningOrders;

public sealed class LineKeyOrder : IComparer<LineKey>
{
    public static readonly LineKeyOrder Instance = new();

    private LineKeyOrder() { }

    public int Compare(LineKey x, LineKey y)
    {
        var byKind = (x.GroupId is not null).CompareTo(y.GroupId is not null);

        return byKind != 0 ? byKind : Nullable.Compare(x.ActId ?? x.GroupId, y.ActId ?? y.GroupId);
    }
}
