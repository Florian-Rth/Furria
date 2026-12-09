using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Authorization;
using Furria.Application.Club;
using Furria.Application.Events;
using Furria.Core.Club;
using Furria.Infrastructure.Club;
using Furria.Infrastructure.Events;

namespace Furria.Api.Endpoints.Events;

public sealed class PostEvent : Endpoint<PostEventRequest, PostEventResponse>
{
    private readonly EventService _eventService;
    private readonly CalendarService _calendarService;

    public PostEvent(EventService eventService, CalendarService calendarService)
    {
        _eventService = eventService;
        _calendarService = calendarService;
    }

    public override void Configure()
    {
        Post("events");
        Definition.RequirePermission(FurriaPermissions.EventsManage);
    }

    public override async Task HandleAsync(PostEventRequest req, CancellationToken ct)
    {
        var result = await _eventService.CreateAsync(ToCommand(req, User.PersonId()), ct);
        if (!result.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(result.Error, ct);
            return;
        }

        var collisions = await _calendarService.FindVenueCollisionsAsync(
            ToCollisionQuery(req, result.Value, User.PersonId()),
            ct
        );

        await Send.OkAsync(ToResponse(result.Value, collisions), cancellation: ct);
    }

    private static CreateEventCommand ToCommand(PostEventRequest req, int? actorPersonId) =>
        new()
        {
            Facts = ToFacts(req),
            IsDressRehearsal = req.IsDressRehearsal,
            Notify = req.Notify,
            ActorPersonId = actorPersonId,
        };

    private static EventFactsCommand ToFacts(PostEventRequest req) =>
        new()
        {
            Title = req.Title,
            StartsAt = req.StartsAt,
            DoorsOpenAt = req.DoorsOpenAt,
            VenueId = req.VenueId,
            Teaser = req.Teaser,
            Description = req.Description,
            AgeHint = req.AgeHint,
            PriceCents = req.PriceCents,
            PresaleStartsAt = req.PresaleStartsAt,
            PresaleVenueIds = req.PresaleVenueIds,
        };

    private static VenueCollisionQuery ToCollisionQuery(
        PostEventRequest req,
        int eventId,
        int? viewerPersonId
    ) =>
        new()
        {
            ViewerPersonId = viewerPersonId,
            VenueId = req.VenueId,
            StartsAt = req.StartsAt,
            EndsAt = null,
            ExcludeCalendarEntryId = eventId,
        };

    private static PostEventResponse ToResponse(
        int eventId,
        IReadOnlyList<CalendarEntrySummary> collisions
    ) => new() { EventId = eventId, VenueCollisions = [.. collisions.Select(ToDto)] };

    private static PostEventCollisionDto ToDto(CalendarEntrySummary collision) =>
        new()
        {
            CalendarEntryId = collision.CalendarEntryId,
            Title = collision.Title,
            StartsAt = collision.StartsAt,
            EndsAt = collision.EndsAt,
        };
}

public sealed record PostEventRequest
{
    public required string Title { get; init; }

    public required DateTimeOffset StartsAt { get; init; }

    public required TimeOnly? DoorsOpenAt { get; init; }

    public required int VenueId { get; init; }

    public required string Teaser { get; init; }

    public required string? Description { get; init; }

    public required string? AgeHint { get; init; }

    public required int? PriceCents { get; init; }

    public required DateTimeOffset? PresaleStartsAt { get; init; }

    public required IReadOnlyList<int> PresaleVenueIds { get; init; }

    public bool IsDressRehearsal { get; init; }

    public bool Notify { get; init; }
}

public sealed class PostEventValidator : Validator<PostEventRequest>
{
    private const string TitleMissingMessage = "Die Veranstaltung braucht einen Titel.";
    private const string TeaserMissingMessage = "Die Veranstaltung braucht eine Kurzbeschreibung.";
    private const string UnknownVenueMessage = "Diesen Ort gibt es nicht im Verzeichnis.";
    private const string DoorsOpenAfterTheStartMessage =
        "Der Einlass liegt vor dem Beginn der Veranstaltung.";
    private const string PresaleAfterTheStartMessage =
        "Der Vorverkauf beginnt vor der Veranstaltung.";
    private const string PriceOutOfRangeMessage = "Dieser Preis ist nicht möglich.";
    private const string OnlyDressRehearsalsNotifyMessage =
        "Angekündigt wird beim Anlegen nur eine Generalprobe.";

    public PostEventValidator()
    {
        RuleFor(request => request.Title).MaximumLength(EventLimits.TitleLength);
        RuleFor(request => request.Title)
            .NotEmpty()
            .When(request => !request.IsDressRehearsal)
            .WithMessage(TitleMissingMessage);
        RuleFor(request => request.Teaser).MaximumLength(EventLimits.TeaserLength);
        RuleFor(request => request.Teaser)
            .NotEmpty()
            .When(request => !request.IsDressRehearsal)
            .WithMessage(TeaserMissingMessage);
        RuleFor(request => request.Description).MaximumLength(EventLimits.DescriptionLength);
        RuleFor(request => request.AgeHint).MaximumLength(EventLimits.AgeHintLength);
        RuleFor(request => request.VenueId).GreaterThan(0).WithMessage(UnknownVenueMessage);
        RuleFor(request => request.DoorsOpenAt)
            .LessThan(request => ClubClock.TimeOf(request.StartsAt))
            .When(request => request.DoorsOpenAt is not null)
            .WithMessage(DoorsOpenAfterTheStartMessage);
        RuleFor(request => request.PresaleStartsAt)
            .LessThan(request => request.StartsAt)
            .When(request => request.PresaleStartsAt is not null)
            .WithMessage(PresaleAfterTheStartMessage);
        RuleFor(request => request.PriceCents)
            .InclusiveBetween(0, EventLimits.MaxPriceCents)
            .When(request => request.PriceCents is not null)
            .WithMessage(PriceOutOfRangeMessage);
        RuleFor(request => request.Notify)
            .Equal(false)
            .When(request => !request.IsDressRehearsal)
            .WithMessage(OnlyDressRehearsalsNotifyMessage);
        RuleFor(request => request.PresaleVenueIds).NotNull();
        RuleFor(request => request.PresaleVenueIds)
            .SetValidator(new PresaleVenueIdsValidator())
            .When(request => request.PresaleVenueIds is not null);
    }
}

public sealed record PostEventResponse
{
    public required int EventId { get; init; }

    public required IReadOnlyList<PostEventCollisionDto> VenueCollisions { get; init; }
}

public sealed record PostEventCollisionDto
{
    public required int CalendarEntryId { get; init; }

    public required string Title { get; init; }

    public required DateTimeOffset StartsAt { get; init; }

    public required DateTimeOffset? EndsAt { get; init; }
}
