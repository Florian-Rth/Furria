using System.Data;
using System.Diagnostics.Contracts;
using System.Linq.Expressions;
using Furria.Application.Groups;
using Furria.Application.Media;
using Furria.Application.Results;
using Furria.Core.Club;
using Furria.Core.Groups;
using Furria.Core.Identity;
using Furria.Core.Ties;
using Furria.Infrastructure.Media;
using Furria.Infrastructure.Persistence;
using Furria.Infrastructure.Public;
using Furria.Infrastructure.Registry;
using Furria.Infrastructure.RunningOrders;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.Groups;

public sealed class GroupService
{
    private const int MemberPreviewSize = 5;
    private const string UnknownGroupMessage = "Diese Gruppe gibt es nicht mehr im Verzeichnis.";
    private const string ArchivedGroupMessage =
        "Eine archivierte Gruppe kann nicht bearbeitet werden.";
    private const string UnknownPersonMessage = "Diese Person steht nicht im Register.";
    private const string UnknownGroupKindMessage = "Diese Gruppenart gibt es nicht.";
    private const string ArchivedGroupKindMessage =
        "Eine archivierte Gruppenart lässt sich einer Gruppe nicht zuordnen.";
    private const string ArchivedGroupKindOnRestoreMessage =
        "Die Gruppenart dieser Gruppe ist archiviert. Hole zuerst die Gruppenart zurück.";
    private const string FutureFoundedYearMessage =
        "Eine Gruppe kann nicht in der Zukunft gegründet worden sein.";
    private const string UnknownVenueMessage = "Diesen Ort gibt es nicht im Verzeichnis.";
    private const string ArchivedVenueMessage =
        "Ein archivierter Ort kann nicht mehr gewählt werden.";
    private const string DuplicateNameMessage = WriteConflictMessages.DuplicateGroupName;
    private const string AlreadyArchivedMessage = "Diese Gruppe ist bereits archiviert.";
    private const string NotArchivedMessage = "Diese Gruppe ist nicht archiviert.";
    private const string UnknownGroupMembershipMessage =
        "Diese Zugehörigkeit gibt es in dieser Gruppe nicht.";
    private const string EndedGroupMembershipMessage = "Diese Zugehörigkeit ist bereits beendet.";
    private const string EndBeforeStartMessage =
        "Eine Zugehörigkeit kann nicht vor ihrem Beginn enden.";
    private const string OpenGroupMembershipMessage = WriteConflictMessages.OpenGroupMembership;
    private const string OverlappingGroupMembershipMessage =
        "Dieser Zeitraum überschneidet sich mit einer bestehenden Zugehörigkeit. "
        + "Ein Wiedereintritt beginnt frühestens am Tag nach dem Ende der vorigen Zugehörigkeit.";

    private const string OpenGroupAdminMessage = WriteConflictMessages.OpenGroupAdmin;
    private const string EndedGroupAdminMessage = "Diese Ernennung ist bereits beendet.";
    private const string EndBeforeGroupAdminMessage =
        "Eine Ernennung kann nicht vor ihrem Beginn enden.";
    private const string UnknownGroupAdminMessage =
        "Diese Ernennung gibt es in dieser Gruppe nicht.";
    private const string OverlappingGroupAdminMessage =
        "Dieser Zeitraum überschneidet sich mit einer bestehenden Ernennung. "
        + "Eine erneute Ernennung beginnt frühestens am Tag nach dem Ende der vorigen.";

    private static readonly Expression<Func<Group, GroupPageRow>> GroupPageProjection =
        group => new GroupPageRow(
            group.Id,
            group.Name,
            group.Description,
            group.IsRecruiting,
            group.IsManagementGroup,
            group.GroupKindId,
            group.GroupKind!.Name,
            group.FoundedYear,
            group.Tone,
            group.Icon,
            group.ArchivedOn,
            group
                .UsualTrainingTimes.OrderBy(usualTime => usualTime.Weekday)
                .ThenBy(usualTime => usualTime.StartsAt)
                .ThenBy(usualTime => usualTime.Id)
                .Select(usualTime => new UsualTimeRow(
                    usualTime.Id,
                    usualTime.Weekday,
                    usualTime.StartsAt,
                    usualTime.DurationMinutes,
                    usualTime.VenueId,
                    usualTime.Venue!.Name
                ))
                .ToList(),
            group
                .Memberships.OrderBy(membership =>
                    EF.Functions.Collate(membership.Person!.LastName, GermanCollation.Name)
                )
                .ThenBy(membership =>
                    EF.Functions.Collate(membership.Person!.FirstName, GermanCollation.Name)
                )
                .ThenBy(membership => membership.PersonId)
                .ThenBy(membership => membership.JoinedOn)
                .ThenBy(membership => membership.Id)
                .Select(membership => new TieRow(
                    membership.Id,
                    membership.PersonId,
                    membership.Person!.FirstName,
                    membership.Person!.LastName,
                    null,
                    membership.JoinedOn,
                    membership.LeftOn
                ))
                .ToList(),
            group
                .Admins.OrderBy(admin =>
                    EF.Functions.Collate(admin.Person!.LastName, GermanCollation.Name)
                )
                .ThenBy(admin =>
                    EF.Functions.Collate(admin.Person!.FirstName, GermanCollation.Name)
                )
                .ThenBy(admin => admin.PersonId)
                .ThenBy(admin => admin.SinceOn)
                .ThenBy(admin => admin.Id)
                .Select(admin => new TieRow(
                    admin.Id,
                    admin.PersonId,
                    admin.Person!.FirstName,
                    admin.Person!.LastName,
                    admin.Function,
                    admin.SinceOn,
                    admin.UntilOn
                ))
                .ToList()
        );

    private readonly AppDbContext _dbContext;
    private readonly AffiliationLookup _affiliationLookup;
    private readonly PictureLookup _pictures;
    private readonly PublicFace _publicFace;
    private readonly GroupTools _groupTools;
    private readonly ActKindService _actKinds;
    private readonly TimeProvider _timeProvider;

    public GroupService(
        AppDbContext dbContext,
        AffiliationLookup affiliationLookup,
        PictureLookup pictures,
        PublicFace publicFace,
        GroupTools groupTools,
        ActKindService actKinds,
        TimeProvider timeProvider
    )
    {
        _dbContext = dbContext;
        _affiliationLookup = affiliationLookup;
        _pictures = pictures;
        _publicFace = publicFace;
        _groupTools = groupTools;
        _actKinds = actKinds;
        _timeProvider = timeProvider;
    }

    public async Task<IReadOnlyList<GroupSummary>> GetGroupsAsync(
        int? viewerPersonId,
        CancellationToken ct
    )
    {
        var today = ClubClock.Today(_timeProvider);

        var rows = await _dbContext
            .Groups.AsNoTracking()
            .Where(group => group.ArchivedOn == null)
            .OrderBy(group => EF.Functions.Collate(group.Name, GermanCollation.Name))
            .ThenBy(group => group.Id)
            .Select(group => new GroupCardRow(
                group.Id,
                group.Name,
                group.Description,
                group.IsRecruiting,
                group.IsManagementGroup,
                group.GroupKind!.Name,
                group.FoundedYear,
                group.Tone,
                group.Icon,
                group
                    .Memberships.AsQueryable()
                    .Where(Running.GroupMemberships(today))
                    .Any(membership => membership.PersonId == viewerPersonId),
                group
                    .Admins.AsQueryable()
                    .Where(Running.GroupAdmins(today))
                    .Any(admin => admin.PersonId == viewerPersonId),
                group
                    .Memberships.AsQueryable()
                    .Where(Running.GroupMemberships(today))
                    .OrderBy(membership =>
                        EF.Functions.Collate(membership.Person!.LastName, GermanCollation.Name)
                    )
                    .ThenBy(membership =>
                        EF.Functions.Collate(membership.Person!.FirstName, GermanCollation.Name)
                    )
                    .ThenBy(membership => membership.PersonId)
                    .Select(membership => new PersonReference
                    {
                        PersonId = membership.PersonId,
                        FirstName = membership.Person!.FirstName,
                        LastName = membership.Person!.LastName,
                    })
                    .ToList(),
                group
                    .Admins.AsQueryable()
                    .Where(Running.GroupAdmins(today))
                    .OrderBy(admin =>
                        EF.Functions.Collate(admin.Person!.LastName, GermanCollation.Name)
                    )
                    .ThenBy(admin =>
                        EF.Functions.Collate(admin.Person!.FirstName, GermanCollation.Name)
                    )
                    .ThenBy(admin => admin.PersonId)
                    .Select(admin => new PersonReference
                    {
                        PersonId = admin.PersonId,
                        FirstName = admin.Person!.FirstName,
                        LastName = admin.Person!.LastName,
                    })
                    .ToList()
            ))
            .ToListAsync(ct);

        return await WithPicturesAsync([.. rows.Select(ToSummary)], ct);
    }

    public async Task<IReadOnlyList<PublicGroupSummary>> GetPublicGroupsAsync(
        CancellationToken ct
    ) => await PublicGroupProjection.InNameOrder(_publicFace.Groups).ToListAsync(ct);

    public async Task<IReadOnlyList<MyGroupSummary>> GetMyGroupsAsync(
        int personId,
        CancellationToken ct
    )
    {
        var today = ClubClock.Today(_timeProvider);

        return await _dbContext
            .Groups.AsNoTracking()
            .Where(group => group.ArchivedOn == null)
            .OrderBy(group => EF.Functions.Collate(group.Name, GermanCollation.Name))
            .ThenBy(group => group.Id)
            .Select(group => new MyGroupSummary
            {
                GroupId = group.Id,
                Name = group.Name,
                IsMember = group
                    .Memberships.AsQueryable()
                    .Where(Running.GroupMemberships(today))
                    .Any(membership => membership.PersonId == personId),
                IsAdmin = group
                    .Admins.AsQueryable()
                    .Where(Running.GroupAdmins(today))
                    .Any(admin => admin.PersonId == personId),
            })
            .Where(group => group.IsMember || group.IsAdmin)
            .ToListAsync(ct);
    }

    public async Task<Result<GroupDetails>> GetGroupAsync(
        int groupId,
        int? viewerPersonId,
        CancellationToken ct
    )
    {
        var today = ClubClock.Today(_timeProvider);

        var row = await _dbContext
            .Groups.AsNoTracking()
            .Where(group => group.Id == groupId && group.ArchivedOn == null)
            .Select(GroupPageProjection)
            .SingleOrDefaultAsync(ct);

        if (row is null)
            return Result<GroupDetails>.NotFound(UnknownGroupMessage);

        var affiliated = await AffiliatedAmongAsync(row, today, ct);
        var hasRehearsalRoom = await _groupTools.HasAsync(groupId, GroupTool.RehearsalRoom, ct);

        return Result<GroupDetails>.Success(
            await WithPicturesAsync(
                ToHubDetails(
                    row,
                    new HubFacts(today, affiliated, viewerPersonId, hasRehearsalRoom)
                ),
                ct
            )
        );
    }

    private async Task<IReadOnlyList<GroupSummary>> WithPicturesAsync(
        IReadOnlyList<GroupSummary> groups,
        CancellationToken ct
    )
    {
        var pictures = await _pictures.GroupPicturesOfAsync(
            [.. groups.Select(group => group.GroupId)],
            ct
        );
        var portraits = await _pictures.PortraitsOfAsync(
            [
                .. groups
                    .SelectMany(group => group.MemberPreview.Concat(group.Admins))
                    .Select(person => person.PersonId)
                    .Distinct(),
            ],
            ct
        );

        return
        [
            .. groups.Select(group =>
                group with
                {
                    Picture = pictures.GetValueOrDefault(group.GroupId),
                    MemberPreview = WithPortraits(group.MemberPreview, portraits),
                    Admins = WithPortraits(group.Admins, portraits),
                }
            ),
        ];
    }

    private async Task<GroupDetails> WithPicturesAsync(GroupDetails group, CancellationToken ct)
    {
        var portraits = await _pictures.PortraitsOfAsync(
            [
                .. group
                    .Members.Select(member => member.PersonId)
                    .Concat(group.PastMembers.Select(member => member.PersonId))
                    .Concat(group.Admins.Select(admin => admin.PersonId))
                    .Concat(group.PastAdmins.Select(admin => admin.PersonId))
                    .Distinct(),
            ],
            ct
        );

        return group with
        {
            Picture = await _pictures.GroupPictureOfAsync(group.GroupId, ct),
            Members = WithPortraits(group.Members, portraits),
            PastMembers = WithPortraits(group.PastMembers, portraits),
            Admins = WithPortraits(group.Admins, portraits),
            PastAdmins = WithPortraits(group.PastAdmins, portraits),
        };
    }

    [Pure]
    private static IReadOnlyList<PersonReference> WithPortraits(
        IReadOnlyList<PersonReference> people,
        IReadOnlyDictionary<int, PictureDetails> portraits
    ) =>
        [
            .. people.Select(person =>
                person with
                {
                    Portrait = portraits.GetValueOrDefault(person.PersonId),
                }
            ),
        ];

    [Pure]
    private static IReadOnlyList<HubMember> WithPortraits(
        IReadOnlyList<HubMember> members,
        IReadOnlyDictionary<int, PictureDetails> portraits
    ) =>
        [
            .. members.Select(member =>
                member with
                {
                    Portrait = portraits.GetValueOrDefault(member.PersonId),
                }
            ),
        ];

    [Pure]
    private static IReadOnlyList<HubAdministrator> WithPortraits(
        IReadOnlyList<HubAdministrator> admins,
        IReadOnlyDictionary<int, PictureDetails> portraits
    ) =>
        [
            .. admins.Select(admin =>
                admin with
                {
                    Portrait = portraits.GetValueOrDefault(admin.PersonId),
                }
            ),
        ];

    public async Task<IReadOnlyList<ManagedGroupSummary>> GetManagedGroupsAsync(
        CancellationToken ct
    )
    {
        var today = ClubClock.Today(_timeProvider);

        var rows = await _dbContext
            .Groups.AsNoTracking()
            .OrderBy(group => EF.Functions.Collate(group.Name, GermanCollation.Name))
            .ThenBy(group => group.Id)
            .Select(group => new ManagedGroupRow(
                group.Id,
                group.Name,
                group.Description,
                group.IsRecruiting,
                group.GroupKindId,
                group.GroupKind!.Name,
                group.Tone,
                group.Icon,
                group.ArchivedOn,
                group
                    .Memberships.AsQueryable()
                    .Where(Running.GroupMemberships(today))
                    .Select(membership => new PersonReference
                    {
                        PersonId = membership.PersonId,
                        FirstName = membership.Person!.FirstName,
                        LastName = membership.Person!.LastName,
                    })
                    .ToList(),
                group
                    .Admins.AsQueryable()
                    .Where(Running.GroupAdmins(today))
                    .OrderBy(admin =>
                        EF.Functions.Collate(admin.Person!.LastName, GermanCollation.Name)
                    )
                    .ThenBy(admin =>
                        EF.Functions.Collate(admin.Person!.FirstName, GermanCollation.Name)
                    )
                    .ThenBy(admin => admin.PersonId)
                    .Select(admin => new PersonReference
                    {
                        PersonId = admin.PersonId,
                        FirstName = admin.Person!.FirstName,
                        LastName = admin.Person!.LastName,
                    })
                    .ToList()
            ))
            .ToListAsync(ct);

        var summaries = rows.Select(ToManagedSummary).ToList();
        var portraits = await _pictures.PortraitsOfAsync(
            [
                .. summaries
                    .SelectMany(group => group.Admins)
                    .Select(admin => admin.PersonId)
                    .Distinct(),
            ],
            ct
        );

        return
        [
            .. summaries.Select(group =>
                group with
                {
                    Admins = WithPortraits(group.Admins, portraits),
                }
            ),
        ];
    }

    public async Task<Result<int>> CreateAsync(CreateGroupCommand command, CancellationToken ct)
    {
        if (await NameIsTakenAsync(command.Name, null, ct))
            return Result<int>.Conflict(DuplicateNameMessage);

        if (await GroupKindRefusalAsync(command.GroupKindId, ct) is { } kindRefusal)
            return Result<int>.Carrying(kindRefusal);

        var group = new Group
        {
            Name = command.Name,
            GroupKindId = command.GroupKindId,
            Icon = command.Icon,
        };

        _dbContext.Groups.Add(group);

        var saved = await _dbContext.SaveOrConflictAsync(ct);
        if (!saved.IsSuccess)
            return Result<int>.Conflict(saved.Error.Message);

        return Result<int>.Success(group.Id);
    }

    public async Task<Result> ArchiveAsync(int groupId, CancellationToken ct)
    {
        var group = await _dbContext.Groups.SingleOrDefaultAsync(row => row.Id == groupId, ct);

        if (group is null)
            return Result.NotFound(UnknownGroupMessage);

        if (group.ArchivedOn is not null)
            return Result.Conflict(AlreadyArchivedMessage);

        group.ArchivedOn = ClubClock.Today(_timeProvider);
        await _dbContext.SaveChangesAsync(ct);

        return Result.Success();
    }

    public async Task<Result> RestoreAsync(int groupId, CancellationToken ct)
    {
        var group = await _dbContext.Groups.SingleOrDefaultAsync(row => row.Id == groupId, ct);

        if (group is null)
            return Result.NotFound(UnknownGroupMessage);

        if (group.ArchivedOn is null)
            return Result.Conflict(NotArchivedMessage);

        if (await NameIsTakenAsync(group.Name, groupId, ct))
            return Result.Conflict(DuplicateNameMessage);

        if (await GroupKindIsArchivedAsync(group.GroupKindId, ct))
            return Result.Conflict(ArchivedGroupKindOnRestoreMessage);

        group.ArchivedOn = null;
        await _dbContext.LiftArchivesAsync(
            PeopleWithUnendedTiesIn(groupId, ClubClock.Today(_timeProvider)),
            ct
        );

        return await _dbContext.SaveOrConflictAsync(ct);
    }

    public async Task<Result> UpdateInfoAsync(UpdateGroupInfoCommand command, CancellationToken ct)
    {
        await using var transaction = await _dbContext.Database.BeginTransactionAsync(
            IsolationLevel.ReadCommitted,
            ct
        );
        await _dbContext.LockGroupsAsync([command.GroupId], ct);
        var group = await _dbContext.Groups.SingleOrDefaultAsync(
            row => row.Id == command.GroupId,
            ct
        );

        if (group is null)
            return Result.NotFound(UnknownGroupMessage);

        if (group.ArchivedOn is not null)
            return Result.Conflict(ArchivedGroupMessage);

        if (command.Name is not null && await NameIsTakenAsync(command.Name, command.GroupId, ct))
            return Result.Conflict(DuplicateNameMessage);

        if (await GroupKindRefusalAsync(command.GroupKindId, ct) is { } kindRefusal)
            return kindRefusal;

        if (IsInTheFuture(command.FoundedYear, ClubClock.Today(_timeProvider)))
            return Result.Validation(FutureFoundedYearMessage);

        if (command.Name is { } name && name != group.Name)
            await RenameActsNamedAfterAsync(group, name, ct);

        group.Name = command.Name ?? group.Name;
        group.Description = command.Description;
        group.IsRecruiting = command.IsRecruiting;
        group.IsManagementGroup = command.IsManagementGroup ?? group.IsManagementGroup;
        if (group.GroupKindId != command.GroupKindId)
            await _actKinds.CarryAlongAsync(group.Id, command.GroupKindId, ct);

        group.GroupKindId = command.GroupKindId;
        group.FoundedYear = command.FoundedYear;
        group.Tone = command.Tone;
        group.Icon = command.Icon;

        var saved = await _dbContext.SaveOrConflictAsync(ct);
        if (saved.IsSuccess)
            await transaction.CommitAsync(ct);

        return saved;
    }

    private async Task RenameActsNamedAfterAsync(Group group, string name, CancellationToken ct)
    {
        var relevantYear = ClubSession.RelevantYearOf(ClubClock.Today(_timeProvider));
        var namedAfterGroup = await _dbContext
            .Acts.Where(act =>
                act.GroupId == group.Id && act.SessionYear >= relevantYear && act.Name == group.Name
            )
            .ToListAsync(ct);

        foreach (var act in namedAfterGroup)
            act.Name = name;
    }

    public async Task<Result> SetUsualTrainingTimesAsync(
        SetGroupUsualTrainingTimesCommand command,
        CancellationToken ct
    )
    {
        var group = await GroupStateAsync(command.GroupId, ct);

        if (group is null)
            return Result.NotFound(UnknownGroupMessage);

        if (group.ArchivedOn is not null)
            return Result.Conflict(ArchivedGroupMessage);

        if (await VenueRefusalAsync(command.UsualTrainingTimes, ct) is { } refusal)
            return refusal;

        var current = await _dbContext
            .UsualTrainingTimes.Where(usualTime => usualTime.GroupId == command.GroupId)
            .ToListAsync(ct);

        _dbContext.UsualTrainingTimes.RemoveRange(current);
        _dbContext.UsualTrainingTimes.AddRange(
            command.UsualTrainingTimes.Select(usualTime => ToUsualTime(command.GroupId, usualTime))
        );

        await _dbContext.SaveChangesAsync(ct);

        return Result.Success();
    }

    public async Task<Result<int>> AddMembershipAsync(
        AddGroupMembershipCommand command,
        CancellationToken ct
    )
    {
        var group = await GroupStateAsync(command.GroupId, ct);

        if (group is null)
            return Result<int>.NotFound(UnknownGroupMessage);

        if (group.ArchivedOn is not null)
            return Result<int>.Conflict(ArchivedGroupMessage);

        if (!await PersonExistsAsync(command.PersonId, ct))
            return Result<int>.NotFound(UnknownPersonMessage);

        var chain = await ChainOfAsync(command.GroupId, command.PersonId, ct);

        if (HasOpenRow(chain))
            return Result<int>.Conflict(OpenGroupMembershipMessage);

        if (OverlapsChain(chain, command.JoinedOn))
            return Result<int>.Conflict(OverlappingGroupMembershipMessage);

        var membership = new GroupMembership
        {
            GroupId = command.GroupId,
            PersonId = command.PersonId,
            JoinedOn = command.JoinedOn,
        };

        _dbContext.GroupMemberships.Add(membership);
        await _dbContext.LiftArchiveOfAsync(command.PersonId, ct);

        var saved = await _dbContext.SaveOrConflictAsync(ct);
        if (!saved.IsSuccess)
            return Result<int>.Conflict(saved.Error.Message);

        return Result<int>.Success(membership.Id);
    }

    public async Task<Result> EndMembershipAsync(
        EndGroupMembershipCommand command,
        CancellationToken ct
    )
    {
        var membership = await _dbContext
            .GroupMemberships.Include(row => row.Group)
            .SingleOrDefaultAsync(
                row => row.Id == command.GroupMembershipId && row.GroupId == command.GroupId,
                ct
            );

        if (membership is null)
            return Result.NotFound(UnknownGroupMembershipMessage);

        if (membership.Group!.ArchivedOn is not null)
            return Result.Conflict(ArchivedGroupMessage);

        if (membership.LeftOn is not null)
            return Result.Conflict(EndedGroupMembershipMessage);

        if (command.EndedOn < membership.JoinedOn)
            return Result.Validation(EndBeforeStartMessage);

        membership.LeftOn = command.EndedOn;
        await _dbContext.SaveChangesAsync(ct);

        return Result.Success();
    }

    public async Task<Result<int>> AddAdminAsync(AddGroupAdminCommand command, CancellationToken ct)
    {
        var group = await GroupStateAsync(command.GroupId, ct);

        if (group is null)
            return Result<int>.NotFound(UnknownGroupMessage);

        if (group.ArchivedOn is not null)
            return Result<int>.Conflict(ArchivedGroupMessage);

        if (!await PersonExistsAsync(command.PersonId, ct))
            return Result<int>.NotFound(UnknownPersonMessage);

        var chain = await AdminChainOfAsync(command.GroupId, command.PersonId, ct);

        if (HasOpenRow(chain))
            return Result<int>.Conflict(OpenGroupAdminMessage);

        if (OverlapsChain(chain, command.SinceOn))
            return Result<int>.Conflict(OverlappingGroupAdminMessage);

        var admin = new GroupAdmin
        {
            GroupId = command.GroupId,
            PersonId = command.PersonId,
            Function = command.Function,
            SinceOn = command.SinceOn,
        };

        _dbContext.GroupAdmins.Add(admin);
        await _dbContext.LiftArchiveOfAsync(command.PersonId, ct);

        var saved = await _dbContext.SaveOrConflictAsync(ct);
        if (!saved.IsSuccess)
            return Result<int>.Conflict(saved.Error.Message);

        return Result<int>.Success(admin.Id);
    }

    public async Task<Result> EndAdminAsync(EndGroupAdminCommand command, CancellationToken ct)
    {
        var admin = await _dbContext
            .GroupAdmins.Include(row => row.Group)
            .SingleOrDefaultAsync(
                row => row.Id == command.GroupAdminId && row.GroupId == command.GroupId,
                ct
            );

        if (admin is null)
            return Result.NotFound(UnknownGroupAdminMessage);

        if (admin.Group!.ArchivedOn is not null)
            return Result.Conflict(ArchivedGroupMessage);

        if (admin.UntilOn is not null)
            return Result.Conflict(EndedGroupAdminMessage);

        if (command.EndedOn < admin.SinceOn)
            return Result.Validation(EndBeforeGroupAdminMessage);

        admin.UntilOn = command.EndedOn;
        await _dbContext.SaveChangesAsync(ct);

        return Result.Success();
    }

    private Task<IReadOnlySet<int>> AffiliatedAmongAsync(
        GroupPageRow row,
        DateOnly today,
        CancellationToken ct
    ) =>
        _affiliationLookup.AffiliatedAmongAsync(
            [.. row.Members.Select(tie => tie.PersonId), .. row.Admins.Select(tie => tie.PersonId)],
            today,
            ct
        );

    private Task<GroupState?> GroupStateAsync(int groupId, CancellationToken ct) =>
        _dbContext
            .Groups.AsNoTracking()
            .Where(row => row.Id == groupId)
            .Select(row => new GroupState(row.ArchivedOn))
            .SingleOrDefaultAsync(ct);

    private Task<bool> NameIsTakenAsync(string name, int? exceptGroupId, CancellationToken ct)
    {
        var lowered = name.ToLowerInvariant();

        return _dbContext
            .Groups.AsNoTracking()
            .AnyAsync(
                row =>
                    row.ArchivedOn == null
                    && row.Id != exceptGroupId
                    && row.Name.ToLower() == lowered,
                ct
            );
    }

    private async Task<Result?> GroupKindRefusalAsync(int? groupKindId, CancellationToken ct)
    {
        if (groupKindId is not { } kindId)
            return null;

        var kind = await GroupKindStateAsync(kindId, ct);

        if (kind is null)
            return Result.NotFound(UnknownGroupKindMessage);

        return kind.ArchivedOn is not null ? Result.Conflict(ArchivedGroupKindMessage) : null;
    }

    private async Task<bool> GroupKindIsArchivedAsync(int? groupKindId, CancellationToken ct) =>
        groupKindId is { } kindId
        && await GroupKindStateAsync(kindId, ct) is { ArchivedOn: not null };

    private Task<GroupKindStateRow?> GroupKindStateAsync(int groupKindId, CancellationToken ct) =>
        _dbContext
            .GroupKinds.AsNoTracking()
            .Where(kind => kind.Id == groupKindId)
            .Select(kind => new GroupKindStateRow(kind.ArchivedOn))
            .SingleOrDefaultAsync(ct);

    private async Task<Result?> VenueRefusalAsync(
        IReadOnlyList<UsualTrainingTimeInput> usualTimes,
        CancellationToken ct
    )
    {
        var wanted = usualTimes
            .Select(usualTime => usualTime.VenueId)
            .OfType<int>()
            .Distinct()
            .ToList();

        if (wanted.Count == 0)
            return null;

        var found = await _dbContext
            .Venues.AsNoTracking()
            .Where(venue => wanted.Contains(venue.Id))
            .Select(venue => new VenueStateRow(venue.Id, venue.ArchivedOn))
            .ToListAsync(ct);

        if (found.Count != wanted.Count)
            return Result.NotFound(UnknownVenueMessage);

        return found.Any(venue => venue.ArchivedOn is not null)
            ? Result.Conflict(ArchivedVenueMessage)
            : null;
    }

    private Task<bool> PersonExistsAsync(int personId, CancellationToken ct) =>
        _dbContext.People.AsNoTracking().AnyAsync(row => row.Id == personId, ct);

    private IQueryable<Person> PeopleWithUnendedTiesIn(int groupId, DateOnly today) =>
        _dbContext.People.Where(person =>
            person
                .GroupMemberships.AsQueryable()
                .Where(RunningOrAhead.GroupMemberships(today))
                .Any(membership => membership.GroupId == groupId)
            || person
                .GroupAdminships.AsQueryable()
                .Where(RunningOrAhead.GroupAdmins(today))
                .Any(tenure => tenure.GroupId == groupId)
        );

    private Task<List<PeriodRow>> AdminChainOfAsync(
        int groupId,
        int personId,
        CancellationToken ct
    ) =>
        _dbContext
            .GroupAdmins.AsNoTracking()
            .Where(row => row.GroupId == groupId && row.PersonId == personId)
            .Select(row => new PeriodRow(row.SinceOn, row.UntilOn))
            .ToListAsync(ct);

    private Task<List<PeriodRow>> ChainOfAsync(int groupId, int personId, CancellationToken ct) =>
        _dbContext
            .GroupMemberships.AsNoTracking()
            .Where(row => row.GroupId == groupId && row.PersonId == personId)
            .Select(row => new PeriodRow(row.JoinedOn, row.LeftOn))
            .ToListAsync(ct);

    [Pure]
    private static bool IsInTheFuture(int? foundedYear, DateOnly today) =>
        foundedYear is { } year && year > today.Year;

    [Pure]
    private static UsualTrainingTime ToUsualTime(int groupId, UsualTrainingTimeInput input) =>
        new()
        {
            GroupId = groupId,
            VenueId = input.VenueId,
            Weekday = input.Weekday,
            StartsAt = input.StartsAt,
            DurationMinutes = input.DurationMinutes,
        };

    [Pure]
    private static bool HasOpenRow(IReadOnlyList<PeriodRow> chain) =>
        chain.Any(row => row.EndedOn is null);

    [Pure]
    private static bool OverlapsChain(IReadOnlyList<PeriodRow> chain, DateOnly joinedOn)
    {
        var joined = new DatePeriod { Start = joinedOn, End = null };
        return chain.Any(row => joined.Overlaps(row.AsPeriod));
    }

    [Pure]
    private static bool HasRunningRow(IReadOnlyList<TieRow> rows, int? personId, DateOnly today) =>
        personId is { } viewerId
        && rows.Any(row => row.PersonId == viewerId && row.Period.IsRunningOn(today));

    [Pure]
    private static DateOnly? ChainStartOf(
        IReadOnlyDictionary<int, DateOnly> chains,
        int? personId
    ) => personId is { } viewerId && chains.TryGetValue(viewerId, out var since) ? since : null;

    [Pure]
    private static UsualTrainingTimeDetails ToUsualTimeDetails(UsualTimeRow usualTime) =>
        new()
        {
            UsualTrainingTimeId = usualTime.Id,
            Weekday = usualTime.Weekday,
            StartsAt = usualTime.StartsAt,
            DurationMinutes = usualTime.DurationMinutes,
            VenueId = usualTime.VenueId,
            VenueName = usualTime.VenueName,
        };

    private static GroupDetails ToHubDetails(GroupPageRow row, HubFacts facts)
    {
        var (today, affiliated, viewerPersonId, hasRehearsalRoom) = facts;
        var memberChains = ChainStarts(row.Members);
        var adminChains = ChainStarts(row.Admins);
        var viewerIsMember = HasRunningRow(row.Members, viewerPersonId, today);

        return new GroupDetails
        {
            GroupId = row.Id,
            Name = row.Name,
            Description = row.Description,
            IsRecruiting = row.IsRecruiting,
            IsManagementGroup = row.IsManagementGroup,
            GroupKindId = row.GroupKindId,
            GroupKindName = row.GroupKindName,
            FoundedYear = row.FoundedYear,
            Tone = row.Tone,
            Icon = row.Icon,
            HasRehearsalRoom = hasRehearsalRoom,
            UsualTrainingTimes = [.. row.UsualTrainingTimes.Select(ToUsualTimeDetails)],
            Admins =
            [
                .. RunningRows(row.Admins, today)
                    .Select(tie => ToHubAdministrator(tie, adminChains[tie.PersonId], affiliated)),
            ],
            Members =
            [
                .. RunningRows(row.Members, today)
                    .Select(tie => ToHubMember(tie, memberChains[tie.PersonId], affiliated)),
            ],
            ViewerIsMember = viewerIsMember,
            ViewerIsAdmin = HasRunningRow(row.Admins, viewerPersonId, today),
            ViewerSince = viewerIsMember ? ChainStartOf(memberChains, viewerPersonId) : null,
            PastMembers =
            [
                .. EndedRows(row.Members, today)
                    .Select(tie => ToHubMember(tie, memberChains[tie.PersonId], affiliated)),
            ],
            PastAdmins =
            [
                .. EndedRows(row.Admins, today)
                    .Select(tie => ToHubAdministrator(tie, adminChains[tie.PersonId], affiliated)),
            ],
        };
    }

    private static ManagedGroupSummary ToManagedSummary(ManagedGroupRow row) =>
        new()
        {
            GroupId = row.Id,
            Name = row.Name,
            Description = row.Description,
            IsRecruiting = row.IsRecruiting,
            GroupKindId = row.GroupKindId,
            GroupKindName = row.GroupKindName,
            Tone = row.Tone,
            Icon = row.Icon,
            ArchivedOn = row.ArchivedOn,
            MemberCount = OnePerPerson(row.Members).Count,
            Admins = OnePerPerson(row.Admins),
        };

    private static HubMember ToHubMember(
        TieRow tie,
        DateOnly since,
        IReadOnlySet<int> affiliated
    ) =>
        new()
        {
            GroupMembershipId = tie.RowId,
            PersonId = tie.PersonId,
            FirstName = tie.FirstName,
            LastName = tie.LastName,
            JoinedOn = tie.StartedOn,
            LeftOn = tie.EndedOn,
            Since = since,
            IsAffiliated = affiliated.Contains(tie.PersonId),
        };

    private static HubAdministrator ToHubAdministrator(
        TieRow tie,
        DateOnly since,
        IReadOnlySet<int> affiliated
    ) =>
        new()
        {
            GroupAdminId = tie.RowId,
            PersonId = tie.PersonId,
            FirstName = tie.FirstName,
            LastName = tie.LastName,
            Function = tie.Function,
            SinceOn = tie.StartedOn,
            UntilOn = tie.EndedOn,
            Since = since,
            IsAffiliated = affiliated.Contains(tie.PersonId),
        };

    private static IEnumerable<TieRow> RunningRows(IReadOnlyList<TieRow> rows, DateOnly today) =>
        rows.Where(row => row.Period.IsRunningOn(today));

    private static IEnumerable<TieRow> EndedRows(IReadOnlyList<TieRow> rows, DateOnly today) =>
        rows.Where(row => row.Period.HasEndedBefore(today))
            .OrderByDescending(row => row.StartedOn)
            .ThenByDescending(row => row.RowId);

    private static IReadOnlyDictionary<int, DateOnly> ChainStarts(IReadOnlyList<TieRow> rows) =>
        rows.GroupBy(row => row.PersonId)
            .ToDictionary(chain => chain.Key, chain => chain.Min(row => row.StartedOn));

    private static GroupSummary ToSummary(GroupCardRow row)
    {
        var members = OnePerPerson(row.Members);

        return new GroupSummary
        {
            GroupId = row.Id,
            Name = row.Name,
            Description = row.Description,
            IsRecruiting = row.IsRecruiting,
            IsManagementGroup = row.IsManagementGroup,
            GroupKindName = row.GroupKindName,
            FoundedYear = row.FoundedYear,
            Tone = row.Tone,
            Icon = row.Icon,
            MemberCount = members.Count,
            MemberPreview = [.. members.Take(MemberPreviewSize)],
            Admins = OnePerPerson(row.Admins),
            ViewerIsMember = row.ViewerIsMember,
            ViewerIsAdmin = row.ViewerIsAdmin,
        };
    }

    private static IReadOnlyList<PersonReference> OnePerPerson(
        IReadOnlyList<PersonReference> people
    ) => [.. people.DistinctBy(person => person.PersonId)];

    private sealed record GroupCardRow(
        int Id,
        string Name,
        string Description,
        bool IsRecruiting,
        bool IsManagementGroup,
        string? GroupKindName,
        int? FoundedYear,
        GroupTone? Tone,
        ClubIcon? Icon,
        bool ViewerIsMember,
        bool ViewerIsAdmin,
        IReadOnlyList<PersonReference> Members,
        IReadOnlyList<PersonReference> Admins
    );

    private sealed record GroupPageRow(
        int Id,
        string Name,
        string Description,
        bool IsRecruiting,
        bool IsManagementGroup,
        int? GroupKindId,
        string? GroupKindName,
        int? FoundedYear,
        GroupTone? Tone,
        ClubIcon? Icon,
        DateOnly? ArchivedOn,
        IReadOnlyList<UsualTimeRow> UsualTrainingTimes,
        IReadOnlyList<TieRow> Members,
        IReadOnlyList<TieRow> Admins
    );

    private sealed record UsualTimeRow(
        int Id,
        DayOfWeek Weekday,
        TimeOnly StartsAt,
        int DurationMinutes,
        int? VenueId,
        string? VenueName
    );

    private sealed record ManagedGroupRow(
        int Id,
        string Name,
        string Description,
        bool IsRecruiting,
        int? GroupKindId,
        string? GroupKindName,
        GroupTone? Tone,
        ClubIcon? Icon,
        DateOnly? ArchivedOn,
        IReadOnlyList<PersonReference> Members,
        IReadOnlyList<PersonReference> Admins
    );

    private sealed record TieRow(
        int RowId,
        int PersonId,
        string FirstName,
        string LastName,
        string? Function,
        DateOnly StartedOn,
        DateOnly? EndedOn
    )
    {
        [Pure]
        public DatePeriod Period => new() { Start = StartedOn, End = EndedOn };
    }

    private sealed record GroupState(DateOnly? ArchivedOn);

    private sealed record HubFacts(
        DateOnly Today,
        IReadOnlySet<int> Affiliated,
        int? ViewerPersonId,
        bool HasRehearsalRoom
    );

    private sealed record VenueStateRow(int Id, DateOnly? ArchivedOn);

    private sealed record GroupKindStateRow(DateOnly? ArchivedOn);

    private sealed record PeriodRow(DateOnly StartedOn, DateOnly? EndedOn)
    {
        public DatePeriod AsPeriod => new() { Start = StartedOn, End = EndedOn };
    }
}
