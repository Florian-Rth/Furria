using System.Diagnostics.Contracts;

namespace Furria.Core.RunningOrders;

public readonly record struct LineKey
{
    public int? ActId { get; }

    public int? GroupId { get; }

    private LineKey(int? actId, int? groupId)
    {
        ActId = actId;
        GroupId = groupId;
    }

    [Pure]
    public static LineKey OfAct(int actId) => new(actId, null);

    [Pure]
    public static LineKey OfGroup(int groupId) => new(null, groupId);
}
