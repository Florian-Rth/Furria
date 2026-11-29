using System.Diagnostics.Contracts;
using Furria.Core.RunningOrders;

namespace Furria.Application.RunningOrders;

public sealed class ActScope
{
    public static readonly ActScope Everything = new(null, false);

    public IReadOnlyList<int>? GroupIds { get; }

    public bool EveryGroupsDances { get; }

    public bool SetsWishes => GroupIds is null;

    private ActScope(IReadOnlyList<int>? groupIds, bool everyGroupsDances)
    {
        GroupIds = groupIds;
        EveryGroupsDances = everyGroupsDances;
    }

    [Pure]
    public static ActScope Of(IReadOnlyList<int> groupIds, bool everyGroupsDances) =>
        new(groupIds, everyGroupsDances);

    [Pure]
    public bool Covers(ActPlace place) =>
        GroupIds is null
        || (
            place.GroupId is { } groupId
            && (GroupIds.Contains(groupId) || (EveryGroupsDances && place.Kind == ActKind.Dance))
        );

    [Pure]
    public bool AllowsEditing(ActPlace current, ActPlace edited) =>
        GroupIds is null
        || (current.GroupId == edited.GroupId && Covers(current) && Covers(edited));
}
