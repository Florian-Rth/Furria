using System.Diagnostics.Contracts;
using System.Linq.Expressions;
using Furria.Application.Club;
using Furria.Application.Events;
using Furria.Application.Media;
using Furria.Application.Results;
using Furria.Core.Club;
using Furria.Core.Events;
using Furria.Core.Halls;
using Furria.Core.Media;
using Furria.Infrastructure.Club;
using Furria.Infrastructure.Gallery;
using Furria.Infrastructure.Halls;
using Furria.Infrastructure.Media;
using Furria.Infrastructure.Persistence;
using Furria.Infrastructure.Public;
using Furria.Infrastructure.RunningOrders;
using Furria.Infrastructure.WhatsApp;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.Events;

public sealed class EventService
{
    private const string UnknownEventMessage = "Diese Veranstaltung gibt es nicht.";
    private const string UnknownVenueMessage = "Diesen Ort gibt es nicht im Verzeichnis.";
    private const string ArchivedVenueMessage =
        "Ein archivierter Ort kann nicht mehr gewählt werden.";
    private const string PresaleNotBegunMessage =
        "Die Kartenlage lässt sich erst setzen, wenn der Vorverkauf begonnen hat.";
    private const string AlreadyCancelledMessage = "Diese Veranstaltung ist bereits abgesagt.";
    private const string NotCancelledMessage = "Diese Veranstaltung ist nicht abgesagt.";
    private const string AlreadyPublishedMessage =
        "Diese Veranstaltung ist bereits veröffentlicht.";
    private const string CancelledUnpublishableMessage =
        "Eine abgesagte Veranstaltung wird nicht veröffentlicht.";
    private const string OverMessage = "Diese Veranstaltung ist schon vorbei.";
    private const string MissingDetailsLead = "Für die Veröffentlichung fehlen noch: ";
    private const string DressRehearsalUnpublishableMessage =
        "Eine Generalprobe wird nicht veröffentlicht.";
    private const string DressRehearsalWithoutTicketsMessage =
        "Eine Generalprobe hat keine Karten.";

    private static readonly IReadOnlyDictionary<MissingEventDetail, string> DetailLabels =
        new Dictionary<MissingEventDetail, string>
        {
            [MissingEventDetail.Venue] = "Ort",
            [MissingEventDetail.DoorsOpenAt] = "Einlass",
            [MissingEventDetail.Description] = "Beschreibung",
            [MissingEventDetail.Picture] = "Bild",
        };

    private readonly AppDbContext _dbContext;
    private readonly PublicFace _publicFace;
    private readonly MediaPictures _pictures;
    private readonly RunningOrderService _runningOrders;
    private readonly TablePlanService _tablePlans;
    private readonly CalendarPushOutbox _pushOutbox;
    private readonly WhatsAppPosts _whatsAppPosts;
    private readonly WhatsAppPostUpdates _whatsAppPostUpdates;
    private readonly TimeProvider _timeProvider;

    public EventService(
        AppDbContext dbContext,
        PublicFace publicFace,
        MediaPictures pictures,
        RunningOrderService runningOrders,
        TablePlanService tablePlans,
        CalendarPushOutbox pushOutbox,
        WhatsAppPosts whatsAppPosts,
        WhatsAppPostUpdates whatsAppPostUpdates,
        TimeProvider timeProvider
    )
    {
        _dbContext = dbContext;
        _publicFace = publicFace;
        _pictures = pictures;
        _runningOrders = runningOrders;
        _tablePlans = tablePlans;
        _pushOutbox = pushOutbox;
        _whatsAppPosts = whatsAppPosts;
        _whatsAppPostUpdates = whatsAppPostUpdates;
        _timeProvider = timeProvider;
    }

    public async Task<IReadOnlyList<EventSummary>> GetRelevantEventsAsync(CancellationToken ct)
    {
        var now = _timeProvider.GetUtcNow();
        var relevantSessionOpens = ClubClock.StartOfDay(
            ClubSession.OpeningOf(ClubSession.RelevantYearOf(ClubClock.Today(_timeProvider)))
        );
        var openEndedCutoff = now.AddHours(-CalendarDefaults.OpenEndedHours);

        var rows = await _dbContext
            .Events.AsNoTracking()
            .Where(row =>
                row.CalendarEntry!.StartsAt >= relevantSessionOpens
                || (
                    row.CalendarEntry.EndsAt == null
                        ? row.CalendarEntry.StartsAt > openEndedCutoff
                        : row.CalendarEntry.EndsAt > now
                )
            )
            .OrderBy(row =>
                row.CalendarEntry!.EndsAt == null
                    ? row.CalendarEntry.StartsAt <= openEndedCutoff
                    : row.CalendarEntry.EndsAt <= now
            )
            .ThenBy(row => row.CalendarEntry!.StartsAt)
            .ThenBy(row => row.CalendarEntryId)
            .Select(row => new SummaryRow(
                row.CalendarEntryId,
                row.CalendarEntry!.Title,
                row.CalendarEntry.StartsAt,
                row.CalendarEntry.EndsAt,
                row.CalendarEntry.Venue!.Name,
                row.PresaleStartsAt,
                row.TicketAvailability,
                row.CancelledAt,
                row.CalendarEntry.EndsAt == null
                    ? row.CalendarEntry.StartsAt <= openEndedCutoff
                    : row.CalendarEntry.EndsAt <= now,
                row.PictureId,
                row.Picture == null ? null : row.Picture.RenderedAt,
                row.DoorsOpenAt,
                row.PriceCents,
                row.CalendarEntry.VenueId != null,
                row.CalendarEntry.Description != null && row.CalendarEntry.Description.Trim() != "",
                row.CreatedAt,
                row.PublishedAt,
                row.PresalePlaces.Any(place => place.Venue!.ArchivedOn == null),
                row.WithoutTablePlan,
                row.IsDressRehearsal
            ))
            .ToListAsync(ct);
        var eventIds = rows.Select(row => row.EventId).ToList();
        var settled = await _runningOrders.SettledEventIdsAsync(eventIds, ct);
        var tablePlans = await _tablePlans.CountsOfAsync(eventIds, ct);

        return
        [
            .. rows.Select(row =>
                ToSummary(
                    row,
                    now,
                    _pictures.Of(
                        MediaOwner.Event(row.EventId),
                        row.PictureId,
                        row.PictureRenderedAt
                    ),
                    PlanningOf(
                        PlanningInputsOf(row),
                        new PlanningProgress(
                            settled.Contains(row.EventId),
                            tablePlans.GetValueOrDefault(row.EventId)
                        ),
                        now
                    )
                )
            ),
        ];
    }

    public async Task<EventDetails?> GetEventAsync(int eventId, CancellationToken ct)
    {
        var now = _timeProvider.GetUtcNow();
        var openEndedCutoff = now.AddHours(-CalendarDefaults.OpenEndedHours);

        var row = await _dbContext
            .Events.AsNoTracking()
            .Where(row => row.CalendarEntryId == eventId)
            .Select(row => new DetailsRow(
                row.CalendarEntryId,
                row.CalendarEntry!.Title,
                row.CalendarEntry.StartsAt,
                row.CalendarEntry.EndsAt,
                row.DoorsOpenAt,
                row.CalendarEntry.VenueId,
                row.CalendarEntry.Venue!.Name,
                row.Teaser,
                row.CalendarEntry.Description,
                row.AgeHint,
                row.PriceCents,
                row.PresaleStartsAt,
                row.TicketAvailability,
                row.CancelledAt,
                row.CalendarEntry.EndsAt == null
                    ? row.CalendarEntry.StartsAt <= openEndedCutoff
                    : row.CalendarEntry.EndsAt <= now,
                row.Picture == null
                    ? null
                    : new MediaPictureRow(
                        row.Picture.Id,
                        row.Picture.State,
                        row.Picture.RenderedAt,
                        row.Picture.Crop
                    ),
                row.CreatedAt,
                row.PublishedAt,
                row.PresalePlaces.OrderBy(place => place.SortOrder)
                    .Select(place => new EventPresalePlaceSummary
                    {
                        VenueId = place.VenueId,
                        Name = place.Venue!.Name,
                        IsArchived = place.Venue.ArchivedOn != null,
                    })
                    .ToList(),
                row.WithoutTablePlan,
                row.IsDressRehearsal
            ))
            .SingleOrDefaultAsync(ct);

        if (row is null)
            return null;

        var stalledIds = await _dbContext.StalledAmongAsync([row.Picture], now, ct);
        var settled = await _runningOrders.SettledEventIdsAsync([row.EventId], ct);
        var tablePlans = await _tablePlans.CountsOfAsync([row.EventId], ct);
        var planning = PlanningOf(
            PlanningInputsOf(row),
            new PlanningProgress(
                settled.Contains(row.EventId),
                tablePlans.GetValueOrDefault(row.EventId)
            ),
            now
        );
        return ToDetails(row, now, EditingOf(row, stalledIds), planning);
    }

    public async Task<IReadOnlyList<PublicEventSummary>> GetPublicEventsAsync(CancellationToken ct)
    {
        var now = _timeProvider.GetUtcNow();

        return await _publicFace
            .Events.OrderBy(row => row.CalendarEntry!.StartsAt)
            .ThenBy(row => row.CalendarEntryId)
            .Select(PublicSummaryAt(now))
            .ToListAsync(ct);
    }

    public async Task<PublicEventDetails?> GetPublicEventAsync(int eventId, CancellationToken ct)
    {
        var now = _timeProvider.GetUtcNow();

        var details = await _publicFace
            .Events.Where(row => row.CalendarEntryId == eventId)
            .Select(PublicDetailsAt(now))
            .SingleOrDefaultAsync(ct);

        return details is null ? null : WithShownPresalePlaces(details, now);
    }

    public Task<string?> GetDressRehearsalTitleAsync(int eventId, CancellationToken ct) =>
        _dbContext
            .Events.AsNoTracking()
            .Where(row => row.CalendarEntryId == eventId && row.IsDressRehearsal)
            .Select(row => row.CalendarEntry!.Title)
            .SingleOrDefaultAsync(ct);

    public async Task<Result<int>> CreateAsync(CreateEventCommand command, CancellationToken ct)
    {
        if (EventFactsRules.RefusalOf(command.Facts, command.IsDressRehearsal) is { } factsRefusal)
            return Result<int>.Validation(factsRefusal);

        if (await VenueRefusalAsync(command.Facts, ct) is { } refusal)
            return Result<int>.Validation(refusal);

        var entry = new CalendarEntry
        {
            Kind = CalendarEntryKind.Event,
            Audience = CalendarEntryAudience.Club,
            AsksForResponse = false,
            Event = new Event
            {
                IsDressRehearsal = command.IsDressRehearsal,
                IsAnnounced = command.IsDressRehearsal && command.Notify,
            },
        };
        Apply(entry, command.Facts, _timeProvider.GetUtcNow());

        await using var transaction = await _dbContext.Database.BeginTransactionAsync(ct);
        _dbContext.CalendarEntries.Add(entry);
        await _dbContext.SaveChangesAsync(ct);

        if (entry.Event.IsAnnounced)
            await AnnounceAsync(entry, command.ActorPersonId, ct);

        await transaction.CommitAsync(ct);

        return Result<int>.Success(entry.Id);
    }

    public async Task<Result> UpdateAsync(UpdateEventCommand command, CancellationToken ct)
    {
        await using var transaction = await _dbContext.Database.BeginTransactionAsync(ct);
        var entry = await LockedEventEntryAsync(command.EventId, ct);

        if (entry is null)
            return Result.NotFound(UnknownEventMessage);

        if (
            EventFactsRules.RefusalOf(command.Facts, entry.Event!.IsDressRehearsal) is
            { } factsRefusal
        )
            return Result.Validation(factsRefusal);

        if (await VenueRefusalAsync(command.Facts, ct) is { } refusal)
            return Result.Validation(refusal);

        var slotBefore = CalendarEntrySlot.Of(entry);
        Apply(entry, command.Facts, _timeProvider.GetUtcNow());

        if (entry.Event!.IsDressRehearsal)
            await TellOfChangeAsync(
                entry,
                new WhatsAppEntryChange(
                    command.ActorPersonId,
                    CalendarPushRules.Moves(slotBefore, CalendarEntrySlot.Of(entry))
                ),
                ct
            );
        else
            await _dbContext.SaveChangesAsync(ct);

        await transaction.CommitAsync(ct);

        return Result.Success();
    }

    public async Task<Result> SetTicketAvailabilityAsync(
        int eventId,
        TicketAvailability availability,
        CancellationToken ct
    )
    {
        var held = await TrackedEventAsync(eventId, ct);

        if (held is null)
            return Result.NotFound(UnknownEventMessage);

        if (held.IsDressRehearsal)
            return Result.Conflict(DressRehearsalWithoutTicketsMessage);

        if (!EventSales.HasPresaleBegun(held.PresaleStartsAt, _timeProvider.GetUtcNow()))
            return Result.Conflict(PresaleNotBegunMessage);

        held.TicketAvailability = availability;
        await _dbContext.SaveChangesAsync(ct);

        return Result.Success();
    }

    public async Task<Result> SetCancelledAsync(int eventId, bool isCancelled, CancellationToken ct)
    {
        var held = await TrackedEventAsync(eventId, ct);

        if (held is null)
            return Result.NotFound(UnknownEventMessage);

        if (isCancelled == held.CancelledAt is not null)
            return Result.Conflict(isCancelled ? AlreadyCancelledMessage : NotCancelledMessage);

        held.CancelledAt = isCancelled ? _timeProvider.GetUtcNow() : null;
        await _dbContext.SaveChangesAsync(ct);

        return Result.Success();
    }

    public async Task<Result> PublishAsync(int eventId, CancellationToken ct)
    {
        var entry = await TrackedEventEntryAsync(eventId, ct);

        if (entry is null)
            return Result.NotFound(UnknownEventMessage);

        var now = _timeProvider.GetUtcNow();
        if (PublishRefusalOf(entry, now) is { } refusal)
            return Result.Conflict(refusal);

        entry.Event!.PublishedAt = now;
        await _dbContext.SaveChangesAsync(ct);

        return Result.Success();
    }

    public async Task<Result> DeleteAsync(int eventId, CancellationToken ct)
    {
        await using var transaction = await _dbContext.Database.BeginTransactionAsync(ct);
        var entry = await LockedEventEntryAsync(eventId, ct);

        if (entry is null)
            return Result.NotFound(UnknownEventMessage);

        var wasDressRehearsal = entry.Event!.IsDressRehearsal;
        await _dbContext.KeepSessionOfAlbumsOnAsync(entry, ct);
        _dbContext.CalendarEntries.Remove(entry);
        await _dbContext.SaveChangesAsync(ct);

        if (wasDressRehearsal)
            await _whatsAppPostUpdates.CancelCalendarEntryAsync(entry.Id, ct);

        await transaction.CommitAsync(ct);

        return Result.Success();
    }

    private async Task AnnounceAsync(CalendarEntry entry, int? actorPersonId, CancellationToken ct)
    {
        await _pushOutbox.EnqueueForEveryoneAsync(
            CalendarPushReason.Announced,
            entry,
            actorPersonId,
            ct
        );
        await _dbContext.SaveChangesAsync(ct);
        await _whatsAppPosts.StageCalendarEntryAsync(entry, actorPersonId, ct);
    }

    private async Task TellOfChangeAsync(
        CalendarEntry entry,
        WhatsAppEntryChange change,
        CancellationToken ct
    )
    {
        if (change.Moves && entry.Event is { IsAnnounced: true, CancelledAt: null })
            await _pushOutbox.EnqueueForEveryoneAsync(
                CalendarPushReason.MovedForEveryone,
                entry,
                change.ActorPersonId,
                ct
            );

        await _dbContext.SaveChangesAsync(ct);
        await _whatsAppPostUpdates.KeepCalendarEntryInStepAsync(entry, change, ct);
    }

    private static void Apply(CalendarEntry entry, EventFactsCommand facts, DateTimeOffset now)
    {
        var held = entry.Event!;

        entry.Title = EventFactsRules.TitleOf(facts, held.IsDressRehearsal);
        entry.StartsAt = facts.StartsAt;
        entry.EndsAt = null;
        entry.VenueId = facts.VenueId;
        entry.Description = facts.Description;
        held.DoorsOpenAt = facts.DoorsOpenAt;
        held.Teaser = facts.Teaser;
        held.AgeHint = facts.AgeHint;
        held.PriceCents = facts.PriceCents;
        held.PresaleStartsAt = facts.PresaleStartsAt;
        ReplacePresalePlaces(held, facts.PresaleVenueIds);

        if (!EventSales.HasPresaleBegun(facts.PresaleStartsAt, now))
            held.TicketAvailability = TicketAvailability.Available;
    }

    private static void ReplacePresalePlaces(Event held, IReadOnlyList<int> venueIds)
    {
        foreach (
            var dropped in held.PresalePlaces.Where(p => !venueIds.Contains(p.VenueId)).ToList()
        )
            held.PresalePlaces.Remove(dropped);

        foreach (var (venueId, sortOrder) in venueIds.Select((venueId, index) => (venueId, index)))
        {
            var kept = held.PresalePlaces.SingleOrDefault(place => place.VenueId == venueId);
            if (kept is null)
                held.PresalePlaces.Add(
                    new EventPresalePlace { VenueId = venueId, SortOrder = sortOrder }
                );
            else
                kept.SortOrder = sortOrder;
        }
    }

    [Pure]
    private static string? PublishRefusalOf(CalendarEntry entry, DateTimeOffset now)
    {
        var held = entry.Event!;

        if (held.IsDressRehearsal)
            return DressRehearsalUnpublishableMessage;

        if (held.PublishedAt is not null)
            return AlreadyPublishedMessage;

        if (held.CancelledAt is not null)
            return CancelledUnpublishableMessage;

        if (IsOver(entry.StartsAt, entry.EndsAt, now))
            return OverMessage;

        var missing = EventDetailsCheck.MissingBeforePublishingOf(DetailsFactsOf(entry));

        return missing.Count == 0 ? null : MissingDetailsMessage(missing);
    }

    [Pure]
    private static EventDetailsFacts DetailsFactsOf(CalendarEntry entry) =>
        new()
        {
            HasVenue = entry.VenueId is not null,
            HasDoorsOpenAt = entry.Event!.DoorsOpenAt is not null,
            HasDescription = !string.IsNullOrWhiteSpace(entry.Description),
            HasPicture = entry.Event.PictureId is not null,
            IsPublished = entry.Event.PublishedAt is not null,
        };

    [Pure]
    private static string MissingDetailsMessage(IReadOnlyList<MissingEventDetail> missing) =>
        $"{MissingDetailsLead}{string.Join(", ", missing.Select(detail => DetailLabels[detail]))}.";

    [Pure]
    private static bool IsOver(
        DateTimeOffset startsAt,
        DateTimeOffset? endsAt,
        DateTimeOffset now
    ) => (endsAt ?? startsAt.AddHours(CalendarDefaults.OpenEndedHours)) <= now;

    [Pure]
    private static EventSummary ToSummary(
        SummaryRow row,
        DateTimeOffset now,
        PictureDetails? picture,
        EventPlanning planning
    ) =>
        new()
        {
            EventId = row.EventId,
            Title = row.Title,
            StartsAt = row.StartsAt,
            EndsAt = row.EndsAt,
            VenueName = row.VenueName,
            PresaleStartsAt = row.PresaleStartsAt,
            Status = EventSales.StatusOf(
                row.PresaleStartsAt,
                row.TicketAvailability,
                row.CancelledAt is not null,
                now
            ),
            IsOver = row.IsOver,
            Picture = picture,
            DoorsOpenAt = row.DoorsOpenAt,
            PriceCents = row.PriceCents,
            PublishedAt = row.PublishedAt,
            CreatedAt = row.CreatedAt,
            IsDressRehearsal = row.IsDressRehearsal,
            Planning = planning,
        };

    [Pure]
    private static EventDetails ToDetails(
        DetailsRow row,
        DateTimeOffset now,
        PictureEditingDetails? picture,
        EventPlanning planning
    ) =>
        new()
        {
            EventId = row.EventId,
            Title = row.Title,
            StartsAt = row.StartsAt,
            EndsAt = row.EndsAt,
            DoorsOpenAt = row.DoorsOpenAt,
            VenueId = row.VenueId,
            VenueName = row.VenueName,
            Teaser = row.Teaser,
            Description = row.Description,
            AgeHint = row.AgeHint,
            PriceCents = row.PriceCents,
            PresaleStartsAt = row.PresaleStartsAt,
            TicketAvailability = row.TicketAvailability,
            PresalePlaces = row.PresalePlaces,
            CancelledAt = row.CancelledAt,
            Status = EventSales.StatusOf(
                row.PresaleStartsAt,
                row.TicketAvailability,
                row.CancelledAt is not null,
                now
            ),
            IsOver = row.IsOver,
            Picture = picture,
            PublishedAt = row.PublishedAt,
            CreatedAt = row.CreatedAt,
            IsDressRehearsal = row.IsDressRehearsal,
            Planning = planning,
        };

    [Pure]
    private static PlanningInputs PlanningInputsOf(SummaryRow row) =>
        new(
            row.StartsAt,
            row.CreatedAt,
            row.CancelledAt is not null,
            row.IsOver,
            new EventDetailsFacts
            {
                HasVenue = row.HasVenue,
                HasDoorsOpenAt = row.DoorsOpenAt is not null,
                HasDescription = row.HasDescription,
                HasPicture = row.PictureId is not null,
                IsPublished = row.PublishedAt is not null,
            },
            AreTicketsSet(row.PriceCents, row.PresaleStartsAt, row.HasRunningPresalePlace),
            row.WithoutTablePlan,
            row.IsDressRehearsal
        );

    [Pure]
    private static PlanningInputs PlanningInputsOf(DetailsRow row) =>
        new(
            row.StartsAt,
            row.CreatedAt,
            row.CancelledAt is not null,
            row.IsOver,
            new EventDetailsFacts
            {
                HasVenue = row.VenueId is not null,
                HasDoorsOpenAt = row.DoorsOpenAt is not null,
                HasDescription = !string.IsNullOrWhiteSpace(row.Description),
                HasPicture = row.Picture is not null,
                IsPublished = row.PublishedAt is not null,
            },
            AreTicketsSet(
                row.PriceCents,
                row.PresaleStartsAt,
                row.PresalePlaces.Any(place => !place.IsArchived)
            ),
            row.WithoutTablePlan,
            row.IsDressRehearsal
        );

    [Pure]
    private static bool AreTicketsSet(
        int? priceCents,
        DateTimeOffset? presaleStartsAt,
        bool hasRunningPresalePlace
    ) => priceCents is not null && presaleStartsAt is not null && hasRunningPresalePlace;

    [Pure]
    private static EventPlanning PlanningOf(
        PlanningInputs inputs,
        PlanningProgress progress,
        DateTimeOffset now
    )
    {
        IReadOnlyList<MissingEventDetail> detailsMissing = inputs.IsDressRehearsal
            ? []
            : EventDetailsCheck.MissingOf(inputs.Details);
        var facts = new EventReadinessFacts
        {
            EventDay = ClubClock.DayOf(inputs.StartsAt),
            CreatedDay = ClubClock.DayOf(inputs.CreatedAt),
            IsCancelled = inputs.IsCancelled,
            IsOver = inputs.IsOver,
            AreDetailsDone = detailsMissing.Count == 0,
            AreTicketsSet = inputs.AreTicketsSet,
            IsRunningOrderDone = progress.IsRunningOrderSettled,
            NeedsTablePlan = !inputs.WithoutTablePlan,
            HasPlacedTables = progress.TablePlan is { Tables: > 0 },
            IsDressRehearsal = inputs.IsDressRehearsal,
        };

        return new EventPlanning
        {
            DetailsMissing = detailsMissing,
            Readiness = EventSteps.ReadinessOf(facts, now),
            TablePlan = progress.TablePlan,
            WithoutTablePlan = inputs.WithoutTablePlan,
        };
    }

    [Pure]
    private static Expression<Func<Event, PublicEventSummary>> PublicSummaryAt(
        DateTimeOffset now
    ) =>
        row => new PublicEventSummary
        {
            EventId = row.CalendarEntryId,
            Title = row.CalendarEntry!.Title,
            StartsAt = row.CalendarEntry.StartsAt,
            EndsAt = row.CalendarEntry.EndsAt,
            DoorsOpenAt = DoorsOpenInstantOf(row.CalendarEntry.StartsAt, row.DoorsOpenAt),
            Venue = new PublicEventVenue
            {
                Name = row.CalendarEntry.Venue!.Name,
                Street = row.CalendarEntry.Venue.Street,
                Zip = row.CalendarEntry.Venue.Zip,
                City = row.CalendarEntry.Venue.City,
                Hint = row.CalendarEntry.Venue.Hint,
            },
            Teaser = row.Teaser,
            AgeHint = row.AgeHint,
            PriceCents = row.PriceCents,
            PresaleStartsAt = row.PresaleStartsAt,
            Status = EventSales.StatusOf(
                row.PresaleStartsAt,
                row.TicketAvailability,
                row.CancelledAt != null,
                now
            ),
            Picture = PublicEventPictures.Of(
                row.PictureId,
                row.Picture == null ? null : row.Picture.RenderedAt,
                row.Picture == null ? null : row.Picture.Width,
                row.Picture == null ? null : row.Picture.Height,
                row.Picture == null ? null : row.Picture.Crop
            ),
            ChangedAt =
                row.UpdatedAt > row.CalendarEntry.UpdatedAt
                    ? row.UpdatedAt
                    : row.CalendarEntry.UpdatedAt,
        };

    [Pure]
    private static Expression<Func<Event, PublicEventDetails>> PublicDetailsAt(
        DateTimeOffset now
    ) =>
        row => new PublicEventDetails
        {
            EventId = row.CalendarEntryId,
            Title = row.CalendarEntry!.Title,
            StartsAt = row.CalendarEntry.StartsAt,
            EndsAt = row.CalendarEntry.EndsAt,
            DoorsOpenAt = DoorsOpenInstantOf(row.CalendarEntry.StartsAt, row.DoorsOpenAt),
            Venue = new PublicEventVenue
            {
                Name = row.CalendarEntry.Venue!.Name,
                Street = row.CalendarEntry.Venue.Street,
                Zip = row.CalendarEntry.Venue.Zip,
                City = row.CalendarEntry.Venue.City,
                Hint = row.CalendarEntry.Venue.Hint,
            },
            Teaser = row.Teaser,
            Description = row.CalendarEntry.Description,
            PresalePlaces = row
                .PresalePlaces.Where(place => place.Venue!.ArchivedOn == null)
                .OrderBy(place => place.SortOrder)
                .Select(place => new PublicPresalePlace
                {
                    Name = place.Venue!.Name,
                    Street = place.Venue.Street,
                    Zip = place.Venue.Zip,
                    City = place.Venue.City,
                    Hint = place.Venue.Hint,
                    OpeningHours = place
                        .Venue.OpeningSlots.Select(slot => new VenueOpeningSlotDetails
                        {
                            Weekday = slot.Weekday,
                            Opens = slot.Opens,
                            Closes = slot.Closes,
                        })
                        .ToList(),
                })
                .ToList(),
            AgeHint = row.AgeHint,
            PriceCents = row.PriceCents,
            PresaleStartsAt = row.PresaleStartsAt,
            Status = EventSales.StatusOf(
                row.PresaleStartsAt,
                row.TicketAvailability,
                row.CancelledAt != null,
                now
            ),
            Picture = PublicEventPictures.Of(
                row.PictureId,
                row.Picture == null ? null : row.Picture.RenderedAt,
                row.Picture == null ? null : row.Picture.Width,
                row.Picture == null ? null : row.Picture.Height,
                row.Picture == null ? null : row.Picture.Crop
            ),
        };

    [Pure]
    private static PublicEventDetails WithShownPresalePlaces(
        PublicEventDetails details,
        DateTimeOffset now
    ) =>
        details with
        {
            PresalePlaces = EventSales.ShowsPresalePlaces(details.Status, details.StartsAt, now)
                ?
                [
                    .. details.PresalePlaces.Select(place =>
                        place with
                        {
                            OpeningHours = OpeningHoursOrder.InWeekOrder(place.OpeningHours),
                        }
                    ),
                ]
                : [],
        };

    [Pure]
    private static DateTimeOffset? DoorsOpenInstantOf(
        DateTimeOffset startsAt,
        TimeOnly? doorsOpenAt
    ) => doorsOpenAt is { } time ? ClubClock.At(ClubClock.DayOf(startsAt), time) : null;

    private PictureEditingDetails? EditingOf(DetailsRow row, IReadOnlySet<int> stalledIds) =>
        row.Picture is { } picture
            ? _pictures.EditingOf(MediaOwner.Event(row.EventId), picture, stalledIds)
            : null;

    private Task<CalendarEntry?> TrackedEventEntryAsync(int eventId, CancellationToken ct) =>
        _dbContext
            .CalendarEntries.Include(entry => entry.Event)
                .ThenInclude(held => held!.PresalePlaces)
            .Where(entry => entry.Kind == CalendarEntryKind.Event && entry.Event != null)
            .SingleOrDefaultAsync(entry => entry.Id == eventId, ct);

    private async Task<CalendarEntry?> LockedEventEntryAsync(int eventId, CancellationToken ct)
    {
        await _dbContext.Database.ExecuteSqlAsync(
            $"SELECT 1 FROM calendar_entry WHERE id = {eventId} FOR UPDATE",
            ct
        );

        return await _dbContext
            .CalendarEntries.Include(entry => entry.Event)
                .ThenInclude(held => held!.PresalePlaces)
            .Include(entry => entry.ParticipatingGroups)
            .Include(entry => entry.AudienceGroups)
            .Include(entry => entry.AudiencePeople)
            .AsSplitQuery()
            .Where(entry => entry.Kind == CalendarEntryKind.Event && entry.Event != null)
            .SingleOrDefaultAsync(entry => entry.Id == eventId, ct);
    }

    private Task<Event?> TrackedEventAsync(int eventId, CancellationToken ct) =>
        _dbContext.Events.SingleOrDefaultAsync(row => row.CalendarEntryId == eventId, ct);

    private async Task<string?> VenueRefusalAsync(EventFactsCommand facts, CancellationToken ct)
    {
        int[] venueIds = [facts.VenueId, .. facts.PresaleVenueIds];
        var states = await _dbContext
            .Venues.AsNoTracking()
            .Where(venue => venueIds.Contains(venue.Id))
            .Select(venue => new VenueStateRow(venue.Id, venue.ArchivedOn))
            .ToListAsync(ct);

        return VenueRefusalOf(venueIds, states);
    }

    [Pure]
    private static string? VenueRefusalOf(
        IReadOnlyList<int> venueIds,
        IReadOnlyList<VenueStateRow> states
    )
    {
        if (venueIds.Any(venueId => states.All(state => state.VenueId != venueId)))
            return UnknownVenueMessage;

        return states.Any(state => state.ArchivedOn is not null) ? ArchivedVenueMessage : null;
    }

    private sealed record SummaryRow(
        int EventId,
        string Title,
        DateTimeOffset StartsAt,
        DateTimeOffset? EndsAt,
        string? VenueName,
        DateTimeOffset? PresaleStartsAt,
        TicketAvailability TicketAvailability,
        DateTimeOffset? CancelledAt,
        bool IsOver,
        int? PictureId,
        DateTimeOffset? PictureRenderedAt,
        TimeOnly? DoorsOpenAt,
        int? PriceCents,
        bool HasVenue,
        bool HasDescription,
        DateTimeOffset CreatedAt,
        DateTimeOffset? PublishedAt,
        bool HasRunningPresalePlace,
        bool WithoutTablePlan,
        bool IsDressRehearsal
    );

    private sealed record DetailsRow(
        int EventId,
        string Title,
        DateTimeOffset StartsAt,
        DateTimeOffset? EndsAt,
        TimeOnly? DoorsOpenAt,
        int? VenueId,
        string? VenueName,
        string Teaser,
        string? Description,
        string? AgeHint,
        int? PriceCents,
        DateTimeOffset? PresaleStartsAt,
        TicketAvailability TicketAvailability,
        DateTimeOffset? CancelledAt,
        bool IsOver,
        MediaPictureRow? Picture,
        DateTimeOffset CreatedAt,
        DateTimeOffset? PublishedAt,
        IReadOnlyList<EventPresalePlaceSummary> PresalePlaces,
        bool WithoutTablePlan,
        bool IsDressRehearsal
    );

    private sealed record PlanningInputs(
        DateTimeOffset StartsAt,
        DateTimeOffset CreatedAt,
        bool IsCancelled,
        bool IsOver,
        EventDetailsFacts Details,
        bool AreTicketsSet,
        bool WithoutTablePlan,
        bool IsDressRehearsal
    );

    private sealed record PlanningProgress(bool IsRunningOrderSettled, TablePlanCount? TablePlan);

    private sealed record VenueStateRow(int VenueId, DateOnly? ArchivedOn);
}
