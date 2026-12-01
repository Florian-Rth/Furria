using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Honours;
using Furria.Api.Media;
using Furria.Api.Results;
using Furria.Application.Authorization;
using Furria.Application.GroupMatcher;
using Furria.Application.Groups;
using Furria.Application.Media;
using Furria.Application.Registry;
using Furria.Core.Club;
using Furria.Core.Groups;
using Furria.Core.Media;
using Furria.Infrastructure.Authorization;
using Furria.Infrastructure.GroupMatcher;
using Furria.Infrastructure.Groups;
using Furria.Infrastructure.Media;
using Furria.Infrastructure.Registry;

namespace Furria.Api.Endpoints.Groups;

public sealed class GetGroupById : Endpoint<GetGroupByIdRequest, GetGroupByIdResponse>
{
    private readonly GroupService _groupService;
    private readonly PermissionAuthorizer _authorizer;
    private readonly PictureService _pictureService;
    private readonly PersonHonoursQuery _honoursQuery;
    private readonly GroupMatcherService _groupMatcherService;

    public GetGroupById(
        GroupService groupService,
        PermissionAuthorizer authorizer,
        PictureService pictureService,
        PersonHonoursQuery honoursQuery,
        GroupMatcherService groupMatcherService
    )
    {
        _groupService = groupService;
        _authorizer = authorizer;
        _pictureService = pictureService;
        _honoursQuery = honoursQuery;
        _groupMatcherService = groupMatcherService;
    }

    public override void Configure()
    {
        Get("groups/{groupId}");
    }

    public override async Task HandleAsync(GetGroupByIdRequest req, CancellationToken ct)
    {
        var accountId = User.AccountId();
        if (accountId is null)
        {
            await Send.UnauthorizedAsync(ct);
            return;
        }

        if (!await MayReadAsync(accountId.Value, req.GroupId, ct))
        {
            await Send.ForbiddenAsync(ct);
            return;
        }

        var group = await _groupService.GetGroupAsync(req.GroupId, User.PersonId(), ct);
        if (!group.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(group.Error, ct);
            return;
        }

        var viewerMayManage =
            group.Value.ViewerIsAdmin
            || await _authorizer.IsGrantedAsync(
                accountId.Value,
                FurriaPermissions.GroupsManage,
                ct
            );

        var pictureEditing = viewerMayManage
            ? await _pictureService.EditingOfAsync(MediaOwner.Group(req.GroupId), ct)
            : null;

        var groupMatcher = viewerMayManage
            ? await _groupMatcherService.GetStatusAsync(req.GroupId, ct)
            : null;

        var honours = await _honoursQuery.OfAsync(RosterOf(group.Value), ct);

        await Send.OkAsync(
            ToResponse(group.Value, new(viewerMayManage, pictureEditing, groupMatcher), honours),
            cancellation: ct
        );
    }

    private static IEnumerable<int> RosterOf(GroupDetails group) =>
        group
            .Admins.Concat(group.PastAdmins)
            .Select(admin => admin.PersonId)
            .Concat(group.Members.Concat(group.PastMembers).Select(member => member.PersonId));

    private async Task<bool> MayReadAsync(int accountId, int groupId, CancellationToken ct) =>
        await _authorizer.IsAffiliatedAsync(accountId, ct)
        || await _authorizer.CanAdministerGroupAsync(accountId, groupId, ct);

    private static GetGroupByIdResponse ToResponse(
        GroupDetails group,
        ManagerView managerView,
        PersonHonoursLookup honours
    ) =>
        new()
        {
            GroupId = group.GroupId,
            Name = group.Name,
            Picture = PictureDto.From(group.Picture),
            PictureEditing = PictureEditingDto.From(managerView.PictureEditing),
            Description = group.Description,
            IsRecruiting = group.IsRecruiting,
            IsManagementGroup = group.IsManagementGroup,
            GroupKindId = group.GroupKindId,
            GroupKindName = group.GroupKindName,
            FoundedYear = group.FoundedYear,
            Tone = group.Tone,
            Icon = group.Icon,
            HasRehearsalRoom = group.HasRehearsalRoom,
            UsualTrainingTimes = [.. group.UsualTrainingTimes.Select(ToDto)],
            Admins = [.. group.Admins.Select(admin => ToDto(admin, honours))],
            Members = [.. group.Members.Select(member => ToDto(member, honours))],
            ViewerIsMember = group.ViewerIsMember,
            ViewerIsAdmin = group.ViewerIsAdmin,
            ViewerMayManage = managerView.ViewerMayManage,
            ViewerSince = group.ViewerSince,
            PastMembers = managerView.ViewerMayManage
                ? [.. group.PastMembers.Select(member => ToDto(member, honours))]
                : [],
            PastAdmins = managerView.ViewerMayManage
                ? [.. group.PastAdmins.Select(admin => ToDto(admin, honours))]
                : [],
            GroupMatcher = managerView.GroupMatcher is { } status ? ToDto(status) : null,
        };

    private static GroupMatcherStatusDto ToDto(GroupMatcherStatusDetails status) =>
        new() { IsTakingPart = status.IsTakingPart, OpenStatements = status.OpenStatements };

    private static UsualTrainingTimeDto ToDto(UsualTrainingTimeDetails usualTime) =>
        new()
        {
            UsualTrainingTimeId = usualTime.UsualTrainingTimeId,
            Weekday = usualTime.Weekday,
            StartsAt = usualTime.StartsAt,
            DurationMinutes = usualTime.DurationMinutes,
            VenueId = usualTime.VenueId,
            VenueName = usualTime.VenueName,
        };

    private static HubMemberDto ToDto(HubMember member, PersonHonoursLookup honours) =>
        new()
        {
            GroupMembershipId = member.GroupMembershipId,
            PersonId = member.PersonId,
            FirstName = member.FirstName,
            LastName = member.LastName,
            Portrait = PictureDto.From(member.Portrait),
            JoinedOn = member.JoinedOn,
            LeftOn = member.LeftOn,
            Since = member.Since,
            IsAffiliated = member.IsAffiliated,
            Honours = PersonHonoursDto.From(honours.Of(member.PersonId)),
        };

    private static HubAdminDto ToDto(HubAdministrator admin, PersonHonoursLookup honours) =>
        new()
        {
            GroupAdminId = admin.GroupAdminId,
            PersonId = admin.PersonId,
            FirstName = admin.FirstName,
            LastName = admin.LastName,
            Portrait = PictureDto.From(admin.Portrait),
            Function = admin.Function,
            SinceOn = admin.SinceOn,
            UntilOn = admin.UntilOn,
            Since = admin.Since,
            IsAffiliated = admin.IsAffiliated,
            Honours = PersonHonoursDto.From(honours.Of(admin.PersonId)),
        };

    private sealed record ManagerView(
        bool ViewerMayManage,
        PictureEditingDetails? PictureEditing,
        GroupMatcherStatusDetails? GroupMatcher
    );
}

public sealed record GetGroupByIdRequest
{
    [RouteParam]
    public required int GroupId { get; init; }
}

public sealed class GetGroupByIdValidator : Validator<GetGroupByIdRequest>
{
    public GetGroupByIdValidator()
    {
        RuleFor(request => request.GroupId).GreaterThan(0);
    }
}

public sealed record GetGroupByIdResponse
{
    public required int GroupId { get; init; }

    public required string Name { get; init; }

    public required PictureDto? Picture { get; init; }

    public required PictureEditingDto? PictureEditing { get; init; }

    public required string Description { get; init; }

    public required bool IsRecruiting { get; init; }

    public required bool IsManagementGroup { get; init; }

    public required int? GroupKindId { get; init; }

    public required string? GroupKindName { get; init; }

    public required int? FoundedYear { get; init; }

    public required GroupTone? Tone { get; init; }

    public required ClubIcon? Icon { get; init; }

    public required bool HasRehearsalRoom { get; init; }

    public required IReadOnlyList<UsualTrainingTimeDto> UsualTrainingTimes { get; init; }

    public required IReadOnlyList<HubAdminDto> Admins { get; init; }

    public required IReadOnlyList<HubMemberDto> Members { get; init; }

    public required bool ViewerIsMember { get; init; }

    public required bool ViewerIsAdmin { get; init; }

    public required bool ViewerMayManage { get; init; }

    public required DateOnly? ViewerSince { get; init; }

    public required IReadOnlyList<HubMemberDto> PastMembers { get; init; }

    public required IReadOnlyList<HubAdminDto> PastAdmins { get; init; }

    public required GroupMatcherStatusDto? GroupMatcher { get; init; }
}

public sealed record GroupMatcherStatusDto
{
    public required bool IsTakingPart { get; init; }

    public required int OpenStatements { get; init; }
}

public sealed record UsualTrainingTimeDto
{
    public required int UsualTrainingTimeId { get; init; }

    public required DayOfWeek Weekday { get; init; }

    public required TimeOnly StartsAt { get; init; }

    public required int DurationMinutes { get; init; }

    public required int? VenueId { get; init; }

    public required string? VenueName { get; init; }
}

public sealed record HubMemberDto
{
    public required int GroupMembershipId { get; init; }

    public required int PersonId { get; init; }

    public required string FirstName { get; init; }

    public required string LastName { get; init; }

    public required PictureDto? Portrait { get; init; }

    public required DateOnly JoinedOn { get; init; }

    public required DateOnly? LeftOn { get; init; }

    public required DateOnly Since { get; init; }

    public required bool IsAffiliated { get; init; }

    public required PersonHonoursDto Honours { get; init; }
}

public sealed record HubAdminDto
{
    public required int GroupAdminId { get; init; }

    public required int PersonId { get; init; }

    public required string FirstName { get; init; }

    public required string LastName { get; init; }

    public required PictureDto? Portrait { get; init; }

    public required string? Function { get; init; }

    public required DateOnly SinceOn { get; init; }

    public required DateOnly? UntilOn { get; init; }

    public required DateOnly Since { get; init; }

    public required bool IsAffiliated { get; init; }

    public required PersonHonoursDto Honours { get; init; }
}
