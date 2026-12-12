using System.Diagnostics.Contracts;
using System.Linq.Expressions;
using Furria.Application.Media;
using Furria.Application.RunningOrders;
using Furria.Core.Club;
using Furria.Core.Groups;
using Furria.Core.RunningOrders;
using Furria.Infrastructure.Groups;
using Furria.Infrastructure.Media;
using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.RunningOrders;

public sealed class ActCatalogue
{
    private const int NoActId = 0;

    private readonly AppDbContext _dbContext;
    private readonly PictureLookup _pictures;
    private readonly GroupTools _groupTools;
    private readonly ActKindService _actKinds;
    private readonly TimeProvider _timeProvider;

    public ActCatalogue(
        AppDbContext dbContext,
        PictureLookup pictures,
        GroupTools groupTools,
        ActKindService actKinds,
        TimeProvider timeProvider
    )
    {
        _dbContext = dbContext;
        _pictures = pictures;
        _groupTools = groupTools;
        _actKinds = actKinds;
        _timeProvider = timeProvider;
    }

    public async Task<IReadOnlyList<ActGroupReference>> PlaceableGroupsAsync(CancellationToken ct)
    {
        var groups = await _dbContext
            .Groups.AsNoTracking()
            .Where(group => group.ArchivedOn == null && !group.IsManagementGroup)
            .OrderBy(group => EF.Functions.Collate(group.Name, GermanCollation.Name))
            .ThenBy(group => group.Id)
            .Select(group => new GroupRow(group.Id, group.Name, group.Tone, group.Icon))
            .ToListAsync(ct);
        var pictures = await _pictures.GroupPicturesOfAsync(
            [.. groups.Select(group => group.GroupId)],
            ct
        );

        return
        [
            .. groups.Select(group =>
                ReferenceOf(group, pictures.GetValueOrDefault(group.GroupId))
            ),
        ];
    }

    public async Task<IReadOnlyDictionary<int, ActSummary>> GroupStandInsOnAsync(
        IReadOnlyCollection<int> groupIds,
        DateOnly day,
        CancellationToken ct
    )
    {
        if (groupIds.Count == 0)
            return new Dictionary<int, ActSummary>();

        var groups = await _dbContext
            .Groups.AsNoTracking()
            .Where(group => groupIds.Contains(group.Id))
            .Select(group => new GroupRow(group.Id, group.Name, group.Tone, group.Icon))
            .ToListAsync(ct);
        var memberships = await MembershipsOfAsync(groupIds, ct);
        var casts = groups.ToDictionary(
            group => group.GroupId,
            group => MembersOn(group.GroupId, memberships, day)
        );
        var persons = await PersonsInNameOrderAsync(
            casts.Values.SelectMany(cast => cast).ToHashSet(),
            ct
        );
        var actKinds = await _actKinds.OfGroupsAsync(groupIds, ct);
        var pictures = await _pictures.GroupPicturesOfAsync(groupIds, ct);

        return groups.ToDictionary(
            group => group.GroupId,
            group =>
                StandInOf(
                    group,
                    actKinds.GetValueOrDefault(group.GroupId),
                    pictures.GetValueOrDefault(group.GroupId),
                    InNameOrder(casts[group.GroupId], persons),
                    day
                )
        );
    }

    public async Task<IReadOnlyList<ActSummary>> ActsOnAsync(
        Expression<Func<Act, bool>> filter,
        DateOnly day,
        CancellationToken ct
    )
    {
        var rehearsalRoomGroupIds = _groupTools.GroupIdsWith(GroupTool.RehearsalRoom);
        var acts = await _dbContext
            .Acts.AsNoTracking()
            .Where(filter)
            .OrderBy(act => act.Name)
            .ThenBy(act => act.Id)
            .Select(act => new ActRow(
                act.Id,
                act.Name,
                act.ActKindId,
                act.ActKind == null ? null : act.ActKind.Name,
                act.SessionYear,
                act.ArchivedAt != null,
                act.GroupId,
                act.Group == null ? null : act.Group.Name,
                act.Group == null ? null : act.Group.Tone,
                act.Group == null ? null : act.Group.Icon,
                act.GroupId != null && rehearsalRoomGroupIds.Contains(act.GroupId.Value),
                act.CastFrozenAt != null,
                act.FrozenCast.Select(member => member.PersonId).ToList(),
                act.Wishes.Select(wish => new ActWishDetails
                    {
                        ActWishId = wish.Id,
                        ActId = wish.ActId,
                        Kind = wish.Kind,
                        Strength = wish.Strength,
                    })
                    .ToList()
            ))
            .ToListAsync(ct);

        var groupIds = acts.Where(act => act.GroupId is not null)
            .Select(act => act.GroupId!.Value)
            .ToHashSet();
        var memberships = await MembershipsOfAsync(groupIds, ct);
        var today = ClubClock.Today(_timeProvider);
        var casts = acts.ToDictionary(
            act => act.ActId,
            act => CastOf(act, memberships, CastDayOf(act, day, today))
        );
        var personIds = casts.Values.SelectMany(cast => cast).ToHashSet();
        var persons = await PersonsInNameOrderAsync(personIds, ct);
        var groupPictures = await _pictures.GroupPicturesOfAsync(groupIds, ct);

        return
        [
            .. acts.Select(act =>
                SummaryOf(
                    act,
                    casts[act.ActId],
                    persons,
                    groupPictures.GetValueOrDefault(act.GroupId ?? 0),
                    today
                )
            ),
        ];
    }

    [Pure]
    private static ActSummary SummaryOf(
        ActRow act,
        IReadOnlySet<int> cast,
        IReadOnlyList<CastMember> persons,
        PictureDetails? groupPicture,
        DateOnly today
    ) =>
        new()
        {
            ActId = act.ActId,
            Name = act.Name,
            ActKind = act.ActKindId is { } actKindId
                ? new ActKindReference { ActKindId = actKindId, Name = act.ActKindName! }
                : null,
            SessionYear = act.SessionYear,
            IsClosed = ActSession.IsClosed(act.SessionYear, today),
            IsArchived = act.IsArchived,
            Group = act.GroupId is { } id
                ? new ActGroupReference
                {
                    GroupId = id,
                    Name = act.GroupName!,
                    Tone = act.GroupTone,
                    Icon = act.GroupIcon,
                    Picture = groupPicture,
                }
                : null,
            HasRehearsalRoom = act.HasRehearsalRoom,
            Cast = InNameOrder(cast, persons),
            Wishes = [.. act.Wishes.OrderBy(wish => wish.Kind)],
        };

    [Pure]
    private static ActSummary StandInOf(
        GroupRow group,
        ActKindReference? actKind,
        PictureDetails? picture,
        IReadOnlyList<CastMember> cast,
        DateOnly day
    ) =>
        new()
        {
            ActId = NoActId,
            Name = group.Name,
            ActKind = actKind,
            SessionYear = ClubSession.RelevantYearOf(day),
            IsClosed = false,
            IsArchived = false,
            Group = ReferenceOf(group, picture),
            HasRehearsalRoom = false,
            Cast = cast,
            Wishes = [],
        };

    [Pure]
    private static ActGroupReference ReferenceOf(GroupRow group, PictureDetails? picture) =>
        new()
        {
            GroupId = group.GroupId,
            Name = group.Name,
            Tone = group.Tone,
            Icon = group.Icon,
            Picture = picture,
        };

    [Pure]
    private static IReadOnlySet<int> MembersOn(
        int groupId,
        IReadOnlyList<MembershipRow> memberships,
        DateOnly day
    ) =>
        memberships
            .Where(membership => membership.GroupId == groupId && membership.HeldOn(day))
            .Select(membership => membership.PersonId)
            .ToHashSet();

    [Pure]
    private static DateOnly CastDayOf(ActRow act, DateOnly day, DateOnly today) =>
        act.SessionYear is { } sessionYear && ActSession.IsClosed(sessionYear, today)
            ? Earlier(day, ActSession.CastFreezeDayOf(sessionYear))
            : day;

    [Pure]
    private static DateOnly Earlier(DateOnly day, DateOnly other) => day < other ? day : other;

    [Pure]
    private static IReadOnlySet<int> CastOf(
        ActRow act,
        IReadOnlyList<MembershipRow> memberships,
        DateOnly castDay
    )
    {
        if (act.IsCastFrozen)
            return act.FrozenCast.ToHashSet();

        return act.GroupId is { } groupId
            ? MembersOn(groupId, memberships, castDay)
            : new HashSet<int>();
    }

    [Pure]
    private static IReadOnlyList<CastMember> InNameOrder(
        IEnumerable<int> personIds,
        IReadOnlyList<CastMember> persons
    )
    {
        var wanted = personIds.ToHashSet();

        return [.. persons.Where(person => wanted.Contains(person.PersonId))];
    }

    private async Task<IReadOnlyList<MembershipRow>> MembershipsOfAsync(
        IReadOnlyCollection<int> groupIds,
        CancellationToken ct
    )
    {
        if (groupIds.Count == 0)
            return [];

        return await _dbContext
            .GroupMemberships.AsNoTracking()
            .Where(membership => groupIds.Contains(membership.GroupId))
            .Select(membership => new MembershipRow(
                membership.GroupId,
                membership.PersonId,
                membership.JoinedOn,
                membership.LeftOn
            ))
            .ToListAsync(ct);
    }

    public async Task<IReadOnlyList<CastMember>> PersonsInNameOrderAsync(
        IReadOnlyCollection<int> personIds,
        CancellationToken ct
    )
    {
        if (personIds.Count == 0)
            return [];

        var rows = await _dbContext
            .People.AsNoTracking()
            .Where(person => personIds.Contains(person.Id))
            .OrderBy(person => EF.Functions.Collate(person.LastName, GermanCollation.Name))
            .ThenBy(person => EF.Functions.Collate(person.FirstName, GermanCollation.Name))
            .ThenBy(person => person.Id)
            .Select(person => new
            {
                person.Id,
                person.FirstName,
                person.LastName,
            })
            .ToListAsync(ct);
        var portraits = await _pictures.PortraitsOfAsync(personIds, ct);

        return
        [
            .. rows.Select(row => new CastMember
            {
                PersonId = row.Id,
                FirstName = row.FirstName,
                LastName = row.LastName,
                Portrait = portraits.GetValueOrDefault(row.Id),
                IsAbsent = false,
            }),
        ];
    }

    private sealed record ActRow(
        int ActId,
        string Name,
        int? ActKindId,
        string? ActKindName,
        int? SessionYear,
        bool IsArchived,
        int? GroupId,
        string? GroupName,
        GroupTone? GroupTone,
        ClubIcon? GroupIcon,
        bool HasRehearsalRoom,
        bool IsCastFrozen,
        List<int> FrozenCast,
        List<ActWishDetails> Wishes
    );

    private sealed record GroupRow(int GroupId, string Name, GroupTone? Tone, ClubIcon? Icon);

    private sealed record MembershipRow(
        int GroupId,
        int PersonId,
        DateOnly JoinedOn,
        DateOnly? LeftOn
    )
    {
        [Pure]
        public bool HeldOn(DateOnly day) => JoinedOn <= day && (LeftOn is null || LeftOn >= day);
    }
}
