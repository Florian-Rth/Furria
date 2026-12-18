using FastEndpoints;
using Furria.Api.Authorization;
using Furria.Api.Endpoints.Gallery;
using Furria.Api.Media;
using Furria.Api.Mentions;
using Furria.Application.Management;
using Furria.Application.Start;
using Furria.Core.Clothing;
using Furria.Core.Club;
using Furria.Core.Groups;
using Furria.Core.Media;
using Furria.Core.News;
using Furria.Infrastructure.Authorization;
using Furria.Infrastructure.Media;
using Furria.Infrastructure.Start;

namespace Furria.Api.Endpoints.Start;

public sealed class GetStart : EndpointWithoutRequest<GetStartResponse>
{
    private readonly StartService _startService;
    private readonly PermissionAuthorizer _authorizer;
    private readonly MediaUrlSigner _signer;

    public GetStart(
        StartService startService,
        PermissionAuthorizer authorizer,
        MediaUrlSigner signer
    )
    {
        _startService = startService;
        _authorizer = authorizer;
        _signer = signer;
    }

    public override void Configure()
    {
        Get("start");
    }

    public override async Task HandleAsync(CancellationToken ct)
    {
        var accountId = User.AccountId();
        if (accountId is null)
        {
            await Send.UnauthorizedAsync(ct);
            return;
        }

        var personId = User.PersonId();
        if (personId is null && !await _authorizer.IsManagingLoginAsync(accountId.Value, ct))
        {
            await Send.UnauthorizedAsync(ct);
            return;
        }

        var start = await _startService.GetAsync(accountId.Value, personId, ct);

        await Send.OkAsync(ToResponse(start), cancellation: ct);
    }

    private GetStartResponse ToResponse(StartDetails start) =>
        new()
        {
            AsOf = start.AsOf,
            Today = start.Today,
            ReshapeAt = start.ReshapeAt,
            ViewerIsActiveInClub = start.ViewerIsActiveInClub,
            ClubGroupInviteLink = start.ClubGroupInviteLink,
            Panels = [.. start.Panels.Select(ToDto)],
        };

    private StartPanelDto ToDto(StartPanel panel) =>
        new()
        {
            Kind = panel.Kind,
            ShownCount = panel.ShownCount,
            Entries = panel.Entries?.Select(ToDto).ToList(),
            Announcements = panel.Announcements?.Select(ToDto).ToList(),
            AnnouncementAddOns = panel.AnnouncementAddOns?.Select(ToDto).ToList(),
            Mine = panel.Mine?.Select(ToDto).ToList(),
            GroupMoments = panel.GroupMoments?.Select(ToDto).ToList(),
            ToDos = panel.ToDos?.Select(ToDto).ToList(),
            Albums = panel.Albums?.Select(ToDto).ToList(),
            News = panel.News?.Select(ToDto).ToList(),
            BeerTabs = panel.BeerTabs?.Select(ToDto).ToList(),
            Clothing = panel.Clothing is { } clothing ? ToDto(clothing) : null,
        };

    private static StartClothingDto ToDto(StartClothingSummary clothing) =>
        new()
        {
            ReadyOrders = [.. clothing.ReadyOrders.Select(ToDto)],
            OpenOrderCount = clothing.OpenOrderCount,
            OpenLoanCount = clothing.OpenLoanCount,
        };

    private static StartClothingOrderDto ToDto(StartClothingOrderSummary order) =>
        new()
        {
            ClothingOrderId = order.ClothingOrderId,
            PlacedAt = order.PlacedAt,
            Status = order.Status,
            ReadyLineCount = order.ReadyLineCount,
            OwedCents = order.OwedCents,
        };

    private StartAlbumDto ToDto(StartAlbumSummary album) =>
        new()
        {
            AlbumId = album.AlbumId,
            Title = album.Title,
            ItemCount = album.ItemCount,
            CreatedAt = album.CreatedAt,
            Cover = album.Cover is { } cover
                ? new StartAlbumCoverDto
                {
                    MediaItemId = cover.MediaItemId,
                    Kind = cover.Kind,
                    State = cover.State,
                    Width = cover.Width,
                    Height = cover.Height,
                    CapturedAt = cover.CapturedAt,
                    Urls = GalleryMediaUrls.Of(
                        _signer,
                        cover.MediaItemId,
                        cover.Kind,
                        cover.RenderedAt
                    ),
                }
                : null,
        };

    private static StartBeerTabDto ToDto(StartBeerTabSummary tab) =>
        new()
        {
            BeerPotId = tab.BeerPotId,
            PotIsOpen = tab.PotIsOpen,
            OpenCrates = tab.OpenCrates,
            OpenCents = tab.OpenCents,
            OldestOpenBookedAt = tab.OldestOpenBookedAt,
            Owner = tab.Owner is { } owner ? ToDto(owner) : null,
            PaymentLink = tab.PaymentLink,
        };

    private static StartNewsDto ToDto(StartNewsSummary post) =>
        new()
        {
            Slug = post.Slug,
            Title = post.Title,
            Category = post.Category,
            PublishedAt = post.PublishedAt,
            Picture = PictureDto.From(post.Picture),
        };

    private static StartEntryDto ToDto(StartEntrySummary entry) =>
        new()
        {
            CalendarEntryId = entry.CalendarEntryId,
            Title = entry.Title,
            Kind = entry.Kind,
            StartsAt = entry.StartsAt,
            EndsAt = entry.EndsAt,
            IsRunning = entry.IsRunning,
            IsDressRehearsal = entry.IsDressRehearsal,
            Venue = entry.Venue is null ? null : ToDto(entry.Venue),
            ViewerHoldsVenueKey = entry.ViewerHoldsVenueKey,
            OwnerGroup = entry.OwnerGroup is null ? null : ToDto(entry.OwnerGroup),
            ParticipatingGroups = [.. entry.ParticipatingGroups.Select(ToDto)],
            Audience = entry.Audience,
            AudienceGroups = [.. entry.AudienceGroups.Select(ToDto)],
            ViewerGroupIds = entry.ViewerGroupIds,
            ViewerRuns = entry.ViewerRuns is null ? null : ToDto(entry.ViewerRuns),
            Attendance = entry.Attendance is null ? null : ToDto(entry.Attendance),
            OpenPolls = [.. entry.OpenPolls.Select(ToDto)],
            OpenSignUpLists = [.. entry.OpenSignUpLists.Select(ToDto)],
            Description = entry.Description,
            Event = entry.Event is { } tiedEvent ? ToDto(tiedEvent) : null,
        };

    private static StartEventDto ToDto(StartEvent tiedEvent) =>
        new() { IsCancelled = tiedEvent.IsCancelled, Picture = PictureDto.From(tiedEvent.Picture) };

    private static StartVenueDto ToDto(StartVenue venue) =>
        new()
        {
            VenueId = venue.VenueId,
            Name = venue.Name,
            Street = venue.Street,
            Zip = venue.Zip,
            City = venue.City,
            Hint = venue.Hint,
        };

    private static StartGroupRefDto ToDto(StartGroupRef group) =>
        new()
        {
            GroupId = group.GroupId,
            Name = group.Name,
            Tone = group.Tone,
        };

    private static StartRunDto ToDto(StartRun run) =>
        new() { GroupId = run.GroupId, Function = run.Function };

    private static StartAttendanceDto ToDto(StartAttendance attendance) =>
        new() { ViewerAnswer = attendance.ViewerAnswer, IsOwed = attendance.IsOwed };

    private static StartPollDto ToDto(StartPoll poll) =>
        new()
        {
            PollId = poll.PollId,
            Position = poll.Position,
            Question = poll.Question,
            AllowsMultipleChoices = poll.AllowsMultipleChoices,
            IsAnonymous = poll.IsAnonymous,
            IsOwed = poll.IsOwed,
            Options = [.. poll.Options.Select(ToDto)],
        };

    private static StartPollOptionDto ToDto(StartPollOption option) =>
        new()
        {
            OptionId = option.OptionId,
            Label = option.Label,
            ViewerChose = option.ViewerChose,
        };

    private static StartSignUpListDto ToDto(StartSignUpList list) =>
        new()
        {
            SignUpListId = list.SignUpListId,
            Position = list.Position,
            Title = list.Title,
            Hint = list.Hint,
            IsOwed = list.IsOwed,
            ViewerText = list.ViewerText,
        };

    private static StartAnnouncementAddOnsDto ToDto(StartAnnouncementAddOns announcement) =>
        new()
        {
            AnnouncementId = announcement.AnnouncementId,
            Title = announcement.Title,
            PublishedAt = announcement.PublishedAt,
            Attendance = announcement.Attendance is { } attendance ? ToDto(attendance) : null,
            OpenPolls = [.. announcement.OpenPolls.Select(ToDto)],
            OpenSignUpLists = [.. announcement.OpenSignUpLists.Select(ToDto)],
        };

    private static StartAnnouncementAttendanceDto ToDto(StartAnnouncementAttendance attendance) =>
        new()
        {
            Position = attendance.Position,
            ViewerAnswer = attendance.ViewerAnswer,
            IsOwed = attendance.IsOwed,
        };

    private static StartAnnouncementDto ToDto(StartAnnouncementSummary announcement) =>
        new()
        {
            AnnouncementId = announcement.AnnouncementId,
            Title = announcement.Title,
            Body = announcement.Body,
            Mentions = AnnouncementMentionsDto.From(announcement.Mentions),
            PublishedAt = announcement.PublishedAt,
            ValidUntil = announcement.ValidUntil,
            IsNew = announcement.IsNew,
            Author = announcement.Author is { } author ? ToDto(author) : null,
        };

    private static StartPersonDto ToDto(StartPerson person) =>
        new()
        {
            PersonId = person.PersonId,
            FirstName = person.FirstName,
            LastName = person.LastName,
            Portrait = PictureDto.From(person.Portrait),
            OfficeName = person.OfficeName,
        };

    private static StartMineDto ToDto(StartMineSummary item) =>
        new()
        {
            Kind = item.Kind,
            SubjectId = item.SubjectId,
            On = item.On,
            Until = item.Until,
            Name = item.Name,
            GroupTone = item.GroupTone,
            Function = item.Function,
            ChangedBy = item.ChangedBy is null ? null : ToDto(item.ChangedBy),
            SessionStartYear = item.SessionStartYear,
            Years = item.Years,
            PermissionKeys = item.PermissionKeys,
        };

    private static StartPersonRefDto ToDto(StartPersonRef person) =>
        new()
        {
            PersonId = person.PersonId,
            FirstName = person.FirstName,
            LastName = person.LastName,
        };

    private static StartGroupMomentDto ToDto(StartGroupMoment moment) =>
        new()
        {
            Kind = moment.Kind,
            GroupId = moment.GroupId,
            Name = moment.Name,
            Tone = moment.Tone,
            Years = moment.Years,
            FoundedYear = moment.FoundedYear,
            Until = moment.Until,
        };

    private static StartToDoDto ToDto(ToDoSummary toDo) =>
        new()
        {
            Kind = toDo.Kind,
            Count = toDo.Count,
            Group = toDo.Group is { } group
                ? new()
                {
                    GroupId = group.GroupId,
                    Name = group.Name,
                    Tone = group.Tone,
                }
                : null,
        };
}

public sealed record GetStartResponse
{
    public required DateTimeOffset AsOf { get; init; }

    public required DateOnly Today { get; init; }

    public required DateTimeOffset? ReshapeAt { get; init; }

    public required bool ViewerIsActiveInClub { get; init; }

    public required string? ClubGroupInviteLink { get; init; }

    public required IReadOnlyList<StartPanelDto> Panels { get; init; }
}

public sealed record StartPanelDto
{
    public required StartPanelKind Kind { get; init; }

    public required int ShownCount { get; init; }

    public required IReadOnlyList<StartEntryDto>? Entries { get; init; }

    public required IReadOnlyList<StartAnnouncementDto>? Announcements { get; init; }

    public required IReadOnlyList<StartAnnouncementAddOnsDto>? AnnouncementAddOns { get; init; }

    public required IReadOnlyList<StartMineDto>? Mine { get; init; }

    public required IReadOnlyList<StartGroupMomentDto>? GroupMoments { get; init; }

    public required IReadOnlyList<StartToDoDto>? ToDos { get; init; }

    public required IReadOnlyList<StartAlbumDto>? Albums { get; init; }

    public required IReadOnlyList<StartNewsDto>? News { get; init; }

    public required IReadOnlyList<StartBeerTabDto>? BeerTabs { get; init; }

    public required StartClothingDto? Clothing { get; init; }
}

public sealed record StartClothingDto
{
    public required IReadOnlyList<StartClothingOrderDto> ReadyOrders { get; init; }

    public required int OpenOrderCount { get; init; }

    public required int OpenLoanCount { get; init; }
}

public sealed record StartClothingOrderDto
{
    public required int ClothingOrderId { get; init; }

    public required DateTimeOffset PlacedAt { get; init; }

    public required ClothingOrderStatus Status { get; init; }

    public required int ReadyLineCount { get; init; }

    public required int OwedCents { get; init; }
}

public sealed record StartBeerTabDto
{
    public required int BeerPotId { get; init; }

    public required bool PotIsOpen { get; init; }

    public required int OpenCrates { get; init; }

    public required int OpenCents { get; init; }

    public required DateTimeOffset OldestOpenBookedAt { get; init; }

    public required StartPersonRefDto? Owner { get; init; }

    public required string? PaymentLink { get; init; }
}

public sealed record StartNewsDto
{
    public required string Slug { get; init; }

    public required string Title { get; init; }

    public required NewsCategory Category { get; init; }

    public required DateTimeOffset PublishedAt { get; init; }

    public required PictureDto? Picture { get; init; }
}

public sealed record StartAlbumDto
{
    public required int AlbumId { get; init; }

    public required string Title { get; init; }

    public required int ItemCount { get; init; }

    public required DateTimeOffset CreatedAt { get; init; }

    public required StartAlbumCoverDto? Cover { get; init; }
}

public sealed record StartAlbumCoverDto
{
    public required int MediaItemId { get; init; }

    public required MediaKind Kind { get; init; }

    public required MediaItemState State { get; init; }

    public required int? Width { get; init; }

    public required int? Height { get; init; }

    public required DateTimeOffset? CapturedAt { get; init; }

    public required GalleryMediaUrlsDto Urls { get; init; }
}

public sealed record StartEntryDto
{
    public required int CalendarEntryId { get; init; }

    public required string Title { get; init; }

    public required CalendarEntryKind Kind { get; init; }

    public required DateTimeOffset StartsAt { get; init; }

    public required DateTimeOffset? EndsAt { get; init; }

    public required bool IsRunning { get; init; }

    public required bool IsDressRehearsal { get; init; }

    public required StartVenueDto? Venue { get; init; }

    public required bool ViewerHoldsVenueKey { get; init; }

    public required StartGroupRefDto? OwnerGroup { get; init; }

    public required IReadOnlyList<StartGroupRefDto> ParticipatingGroups { get; init; }

    public required CalendarEntryAudience Audience { get; init; }

    public required IReadOnlyList<StartGroupRefDto> AudienceGroups { get; init; }

    public required IReadOnlyList<int> ViewerGroupIds { get; init; }

    public required StartRunDto? ViewerRuns { get; init; }

    public required StartAttendanceDto? Attendance { get; init; }

    public required IReadOnlyList<StartPollDto> OpenPolls { get; init; }

    public required IReadOnlyList<StartSignUpListDto> OpenSignUpLists { get; init; }

    public required string? Description { get; init; }

    public required StartEventDto? Event { get; init; }
}

public sealed record StartEventDto
{
    public required bool IsCancelled { get; init; }

    public required PictureDto? Picture { get; init; }
}

public sealed record StartVenueDto
{
    public required int VenueId { get; init; }

    public required string Name { get; init; }

    public required string? Street { get; init; }

    public required string? Zip { get; init; }

    public required string? City { get; init; }

    public required string? Hint { get; init; }
}

public sealed record StartGroupRefDto
{
    public required int GroupId { get; init; }

    public required string Name { get; init; }

    public required GroupTone? Tone { get; init; }
}

public sealed record StartRunDto
{
    public required int GroupId { get; init; }

    public required string? Function { get; init; }
}

public sealed record StartAttendanceDto
{
    public required AttendanceAnswer? ViewerAnswer { get; init; }

    public required bool IsOwed { get; init; }
}

public sealed record StartPollDto
{
    public required int PollId { get; init; }

    public required int Position { get; init; }

    public required string Question { get; init; }

    public required bool AllowsMultipleChoices { get; init; }

    public required bool IsAnonymous { get; init; }

    public required bool IsOwed { get; init; }

    public required IReadOnlyList<StartPollOptionDto> Options { get; init; }
}

public sealed record StartPollOptionDto
{
    public required int OptionId { get; init; }

    public required string Label { get; init; }

    public required bool ViewerChose { get; init; }
}

public sealed record StartSignUpListDto
{
    public required int SignUpListId { get; init; }

    public required int Position { get; init; }

    public required string Title { get; init; }

    public required string? Hint { get; init; }

    public required bool IsOwed { get; init; }

    public required string? ViewerText { get; init; }
}

public sealed record StartAnnouncementAddOnsDto
{
    public required int AnnouncementId { get; init; }

    public required string Title { get; init; }

    public required DateTimeOffset PublishedAt { get; init; }

    public required StartAnnouncementAttendanceDto? Attendance { get; init; }

    public required IReadOnlyList<StartPollDto> OpenPolls { get; init; }

    public required IReadOnlyList<StartSignUpListDto> OpenSignUpLists { get; init; }
}

public sealed record StartAnnouncementAttendanceDto
{
    public required int Position { get; init; }

    public required AttendanceAnswer? ViewerAnswer { get; init; }

    public required bool IsOwed { get; init; }
}

public sealed record StartAnnouncementDto
{
    public required int AnnouncementId { get; init; }

    public required string Title { get; init; }

    public required string Body { get; init; }

    public required AnnouncementMentionsDto Mentions { get; init; }

    public required DateTimeOffset PublishedAt { get; init; }

    public required DateOnly? ValidUntil { get; init; }

    public required bool IsNew { get; init; }

    public required StartPersonDto? Author { get; init; }
}

public sealed record StartPersonDto
{
    public required int PersonId { get; init; }

    public required string FirstName { get; init; }

    public required string LastName { get; init; }

    public required PictureDto? Portrait { get; init; }

    public required string? OfficeName { get; init; }
}

public sealed record StartMineDto
{
    public required StartMineKind Kind { get; init; }

    public required int? SubjectId { get; init; }

    public required DateOnly On { get; init; }

    public required DateOnly Until { get; init; }

    public required string? Name { get; init; }

    public required GroupTone? GroupTone { get; init; }

    public required string? Function { get; init; }

    public required StartPersonRefDto? ChangedBy { get; init; }

    public required int? SessionStartYear { get; init; }

    public required int? Years { get; init; }

    public required IReadOnlyList<string>? PermissionKeys { get; init; }
}

public sealed record StartPersonRefDto
{
    public required int PersonId { get; init; }

    public required string FirstName { get; init; }

    public required string LastName { get; init; }
}

public sealed record StartGroupMomentDto
{
    public required StartGroupMomentKind Kind { get; init; }

    public required int GroupId { get; init; }

    public required string Name { get; init; }

    public required GroupTone? Tone { get; init; }

    public required int Years { get; init; }

    public required int FoundedYear { get; init; }

    public required DateOnly Until { get; init; }
}

public sealed record StartToDoDto
{
    public required ToDoKind Kind { get; init; }

    public required int Count { get; init; }

    public required StartToDoGroupDto? Group { get; init; }
}

public sealed record StartToDoGroupDto
{
    public required int GroupId { get; init; }

    public required string Name { get; init; }

    public required GroupTone? Tone { get; init; }
}
