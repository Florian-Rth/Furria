using Furria.Core.Club;
using Furria.Core.Groups;
using Furria.Core.RunningOrders;

namespace Furria.Tests.Common.Builder;

public sealed class GroupSeedBuilder
{
    private static readonly DateOnly DefaultJoinedOn = new(2020, 11, 11);

    private readonly List<GroupKindIntent> _groupKinds = [];
    private readonly List<ActKindIntent> _actKinds = [];
    private readonly List<GroupIntent> _groups = [];
    private readonly List<GroupMembershipIntent> _memberships = [];
    private readonly List<GroupAdminIntent> _admins = [];

    internal IReadOnlyList<GroupKindIntent> GroupKinds => _groupKinds;

    internal IReadOnlyList<ActKindIntent> ActKinds => _actKinds;

    internal IReadOnlyList<GroupIntent> Groups => _groups;

    internal IReadOnlyList<GroupMembershipIntent> Memberships => _memberships;

    internal IReadOnlyList<GroupAdminIntent> Admins => _admins;

    public GroupSeedBuilder AddGroupKind(
        string alias,
        string name,
        DateOnly? archivedOn = null,
        IReadOnlyList<GroupTool>? tools = null
    )
    {
        _groupKinds.Add(new GroupKindIntent(alias, name, archivedOn, tools ?? []));
        return this;
    }

    public GroupSeedBuilder AddActKind(
        string alias,
        string name,
        DateOnly? archivedOn = null,
        RuleStrength? spread = null
    )
    {
        _actKinds.Add(new ActKindIntent(alias, name, archivedOn, spread));
        return this;
    }

    public GroupSeedBuilder AddGroup(
        string alias,
        string name,
        string description = "",
        bool isRecruiting = false,
        DateOnly? archivedOn = null,
        string? groupKindAlias = null,
        int? foundedYear = null,
        GroupTone? tone = null,
        ClubIcon? icon = null,
        bool isManagementGroup = false
    )
    {
        _groups.Add(
            new GroupIntent(
                alias,
                name,
                description,
                isRecruiting,
                archivedOn,
                groupKindAlias,
                foundedYear,
                tone,
                icon,
                isManagementGroup
            )
        );
        return this;
    }

    public GroupSeedBuilder AddGroupMembership(
        string alias,
        string groupAlias,
        string personAlias,
        DateOnly? joinedOn = null,
        DateOnly? leftOn = null
    )
    {
        _memberships.Add(
            new GroupMembershipIntent(
                alias,
                groupAlias,
                personAlias,
                joinedOn ?? DefaultJoinedOn,
                leftOn
            )
        );
        return this;
    }

    public GroupSeedBuilder AddGroupAdmin(
        string alias,
        string groupAlias,
        string personAlias,
        string? function = null,
        DateOnly? sinceOn = null,
        DateOnly? untilOn = null
    )
    {
        _admins.Add(
            new GroupAdminIntent(
                alias,
                groupAlias,
                personAlias,
                function,
                sinceOn ?? DefaultJoinedOn,
                untilOn
            )
        );
        return this;
    }

    internal sealed record GroupKindIntent(
        string Alias,
        string Name,
        DateOnly? ArchivedOn,
        IReadOnlyList<GroupTool> Tools
    );

    internal sealed record ActKindIntent(
        string Alias,
        string Name,
        DateOnly? ArchivedOn,
        RuleStrength? Spread
    );

    internal sealed record GroupIntent(
        string Alias,
        string Name,
        string Description,
        bool IsRecruiting,
        DateOnly? ArchivedOn,
        string? GroupKindAlias,
        int? FoundedYear,
        GroupTone? Tone,
        ClubIcon? Icon,
        bool IsManagementGroup
    );

    internal sealed record GroupMembershipIntent(
        string Alias,
        string GroupAlias,
        string PersonAlias,
        DateOnly JoinedOn,
        DateOnly? LeftOn
    );

    internal sealed record GroupAdminIntent(
        string Alias,
        string GroupAlias,
        string PersonAlias,
        string? Function,
        DateOnly SinceOn,
        DateOnly? UntilOn
    );
}
