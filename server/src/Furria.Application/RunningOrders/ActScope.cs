using System.Diagnostics.Contracts;

namespace Furria.Application.RunningOrders;

public sealed class ActScope
{
    public static readonly ActScope Everything = new(null, false);

    public IReadOnlyList<int>? GroupIds { get; }

    public bool EveryGroupsDances { get; }

    public bool SetsWishes => GroupIds is null;

    public bool PlacesGroups => GroupIds is null;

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
            && (GroupIds.Contains(groupId) || (EveryGroupsDances && place.HasRehearsalRoom))
        );

    [Pure]
    public bool DependsOnRehearsalRoom(int? groupId) =>
        GroupIds is { } groupIds
        && EveryGroupsDances
        && groupId is { } id
        && !groupIds.Contains(id);

    [Pure]
    public bool AllowsEditing(ActPlace current, ActPlace edited) =>
        GroupIds is null
        || (current.GroupId == edited.GroupId && Covers(current) && Covers(edited));
}
