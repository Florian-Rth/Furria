using Furria.Core.Club;
using Furria.Core.Events;
using Furria.Core.Groups;
using Furria.Infrastructure.Persistence;

namespace Furria.Tests.Common.Builder;

internal static class ClubSeedMaterializer
{
    private static readonly DateTimeOffset DefaultPublishedAt = new(
        2020,
        11,
        11,
        11,
        11,
        0,
        TimeSpan.Zero
    );

    internal static async Task<SeededClub> InsertAsync(
        AppDbContext dbContext,
        ClubSeedBuilder recorded,
        IReadOnlyDictionary<string, int> personIds,
        IReadOnlyDictionary<string, int> groupIds,
        IReadOnlyDictionary<string, int> roleIds,
        CancellationToken ct
    )
    {
        await InsertClubRecordAsync(dbContext, recorded, ct);
        var sessions = await InsertSessionsAsync(dbContext, recorded, ct);
        var venues = await InsertVenuesAsync(dbContext, recorded, ct);
        var usualTrainingTimes = await InsertUsualTrainingTimesAsync(
            dbContext,
            recorded,
            groupIds,
            venues,
            ct
        );
        var announcements = await InsertAnnouncementsAsync(dbContext, recorded, personIds, ct);
        var keyHoldings = await InsertKeyHoldingsAsync(dbContext, recorded, venues, personIds, ct);
        var boardOffices = await InsertBoardOfficesAsync(dbContext, recorded, roleIds, ct);
        var boardSeats = await InsertBoardSeatsAsync(
            dbContext,
            recorded,
            boardOffices,
            personIds,
            ct
        );
        var calendarEntries = await InsertCalendarEntriesAsync(
            dbContext,
            recorded,
            new CalendarEntrySeedIds(venues, groupIds, personIds),
            ct
        );
        var events = await InsertEventsAsync(dbContext, recorded, venues, ct);
        var hosts = new AddOnHostSeedIds(
            calendarEntries.Concat(events).ToDictionary(StringComparer.Ordinal),
            announcements
        );
        var attendanceResponses = await InsertAttendanceResponsesAsync(
            dbContext,
            recorded,
            hosts,
            personIds,
            ct
        );

        var polls = await InsertCalendarPollsAsync(dbContext, recorded, hosts, personIds, ct);
        await InsertCalendarPollVotesAsync(dbContext, recorded, polls, personIds, ct);
        var signUpLists = await InsertCalendarSignUpListsAsync(
            dbContext,
            recorded,
            hosts,
            personIds,
            ct
        );
        var signUpLines = await InsertCalendarSignUpLinesAsync(
            dbContext,
            recorded,
            signUpLists,
            personIds,
            ct
        );
        await InsertAnnouncementLoansAsync(
            dbContext,
            recorded,
            new AnnouncementLoanSeedIds(
                hosts,
                polls.ToDictionary(poll => poll.Key, poll => poll.Value.Id, StringComparer.Ordinal),
                signUpLists
            ),
            ct
        );
        var daySchedules = await InsertCalendarDaySchedulesAsync(
            dbContext,
            recorded,
            calendarEntries,
            ct
        );

        return new SeededClub(
            sessions,
            venues,
            announcements,
            keyHoldings,
            boardOffices,
            boardSeats,
            usualTrainingTimes,
            calendarEntries,
            attendanceResponses,
            events,
            polls.ToDictionary(poll => poll.Key, poll => poll.Value.Id, StringComparer.Ordinal),
            polls
                .SelectMany(poll =>
                    poll.Value.Options.Select(option =>
                        (Key: OptionKey(poll.Key, option.Label), option.Id)
                    )
                )
                .ToDictionary(option => option.Key, option => option.Id, StringComparer.Ordinal),
            signUpLists,
            signUpLines,
            daySchedules.Schedules,
            daySchedules.Steps
        );
    }

    private static async Task InsertAnnouncementLoansAsync(
        AppDbContext dbContext,
        ClubSeedBuilder recorded,
        AnnouncementLoanSeedIds ids,
        CancellationToken ct
    )
    {
        if (recorded.AnnouncementLoans.Count == 0)
            return;

        dbContext.AnnouncementBorrowedAddOns.AddRange(
            recorded.AnnouncementLoans.Select(intent => new AnnouncementBorrowedAddOn
            {
                AnnouncementId = ids.Hosts.AnnouncementIdOf(intent.AnnouncementAlias)!.Value,
                CalendarEntryId = ids.Hosts.CalendarEntryIdOf(intent.CalendarEntryAlias)!.Value,
                Kind = intent.Kind,
                PollId =
                    intent.Kind == AnnouncementAddOnKind.Poll
                        ? SeedAliases.RequireId(ids.PollIds, intent.AddOnAlias!, "Poll")
                        : null,
                SignUpListId =
                    intent.Kind == AnnouncementAddOnKind.SignUpList
                        ? SeedAliases.RequireId(ids.SignUpListIds, intent.AddOnAlias!, "SignUpList")
                        : null,
                Position = intent.Position,
            })
        );
        await dbContext.SaveChangesAsync(ct);
    }

    private static async Task InsertClubRecordAsync(
        AppDbContext dbContext,
        ClubSeedBuilder recorded,
        CancellationToken ct
    )
    {
        if (recorded.ClubRecord is not { } intent)
            return;

        dbContext.ClubRecords.Add(
            new ClubRecord
            {
                Name = intent.Name,
                FoundedYear = intent.FoundedYear,
                Street = intent.Street,
                Zip = intent.Zip,
                City = intent.City,
                Email = intent.Email,
                WebsiteUrl = intent.WebsiteUrl,
                AgeOfConsent = intent.AgeOfConsent,
                Phone = intent.Phone,
                InstagramUrl = intent.InstagramUrl,
                FacebookUrl = intent.FacebookUrl,
                StageWidthMetres = intent.Stage?.WidthMetres,
                StageDepthMetres = intent.Stage?.DepthMetres,
                StageArtworkSvg = intent.Stage?.ArtworkSvg,
            }
        );
        await dbContext.SaveChangesAsync(ct);
    }

    private static async Task<Dictionary<string, int>> InsertSessionsAsync(
        AppDbContext dbContext,
        ClubSeedBuilder recorded,
        CancellationToken ct
    )
    {
        var sessions = recorded.Sessions.ToDictionary(
            intent => intent.Alias,
            intent => new Session
            {
                StartYear = intent.StartYear,
                Number = intent.Number,
                Motto = intent.Motto,
            },
            StringComparer.Ordinal
        );

        if (sessions.Count > 0)
        {
            dbContext.Sessions.AddRange(sessions.Values);
            await dbContext.SaveChangesAsync(ct);
        }

        return sessions.ToDictionary(
            entry => entry.Key,
            entry => entry.Value.Id,
            StringComparer.Ordinal
        );
    }

    private static async Task<Dictionary<string, int>> InsertAnnouncementsAsync(
        AppDbContext dbContext,
        ClubSeedBuilder recorded,
        IReadOnlyDictionary<string, int> personIds,
        CancellationToken ct
    )
    {
        var announcements = recorded.Announcements.ToDictionary(
            intent => intent.Alias,
            intent => new Announcement
            {
                AuthorPersonId = personIds[intent.AuthorPersonAlias],
                Title = intent.Title,
                Body = intent.Body,
                PublishedAt = intent.PublishedAt ?? DefaultPublishedAt,
                ValidUntil = intent.ValidUntil,
                AttendancePosition = intent.Attendance?.Position,
                AnswersUntil = intent.Attendance?.AnswersUntil,
                AttendanceClosedAt = intent.Attendance?.ClosedAt,
                AttendanceLastRemindedAt = intent.Attendance?.LastRemindedAt,
            },
            StringComparer.Ordinal
        );

        if (announcements.Count > 0)
        {
            dbContext.Announcements.AddRange(announcements.Values);
            await dbContext.SaveChangesAsync(ct);
        }

        return announcements.ToDictionary(
            entry => entry.Key,
            entry => entry.Value.Id,
            StringComparer.Ordinal
        );
    }

    private static async Task<Dictionary<string, int>> InsertVenuesAsync(
        AppDbContext dbContext,
        ClubSeedBuilder recorded,
        CancellationToken ct
    )
    {
        var venues = recorded.Venues.ToDictionary(
            intent => intent.Alias,
            intent => new Venue
            {
                Name = intent.Name,
                Street = intent.Street,
                Zip = intent.Zip,
                City = intent.City,
                Hint = intent.Hint,
                SortOrder = intent.SortOrder,
                ArchivedOn = intent.ArchivedOn,
                OpeningSlots =
                [
                    .. recorded
                        .VenueOpeningSlots.Where(slot => slot.VenueAlias == intent.Alias)
                        .Select(slot => new VenueOpeningSlot
                        {
                            Weekday = slot.Weekday,
                            Opens = slot.Opens,
                            Closes = slot.Closes,
                        }),
                ],
            },
            StringComparer.Ordinal
        );

        if (venues.Count > 0)
        {
            dbContext.Venues.AddRange(venues.Values);
            await dbContext.SaveChangesAsync(ct);
        }

        return venues.ToDictionary(
            entry => entry.Key,
            entry => entry.Value.Id,
            StringComparer.Ordinal
        );
    }

    private static async Task<Dictionary<string, int>> InsertUsualTrainingTimesAsync(
        AppDbContext dbContext,
        ClubSeedBuilder recorded,
        IReadOnlyDictionary<string, int> groupIds,
        IReadOnlyDictionary<string, int> venueIds,
        CancellationToken ct
    )
    {
        var usualTimes = recorded.UsualTrainingTimes.ToDictionary(
            intent => intent.Alias,
            intent => new UsualTrainingTime
            {
                GroupId = SeedAliases.RequireId(groupIds, intent.GroupAlias, "Group"),
                VenueId = intent.VenueAlias is null
                    ? null
                    : SeedAliases.RequireId(venueIds, intent.VenueAlias, "Venue"),
                Weekday = intent.Weekday,
                StartsAt = intent.StartsAt,
                DurationMinutes = intent.DurationMinutes,
            },
            StringComparer.Ordinal
        );

        if (usualTimes.Count > 0)
        {
            dbContext.UsualTrainingTimes.AddRange(usualTimes.Values);
            await dbContext.SaveChangesAsync(ct);
        }

        return usualTimes.ToDictionary(
            entry => entry.Key,
            entry => entry.Value.Id,
            StringComparer.Ordinal
        );
    }

    private static async Task<Dictionary<string, int>> InsertKeyHoldingsAsync(
        AppDbContext dbContext,
        ClubSeedBuilder recorded,
        IReadOnlyDictionary<string, int> venueIds,
        IReadOnlyDictionary<string, int> personIds,
        CancellationToken ct
    )
    {
        var keyHoldings = recorded.KeyHoldings.ToDictionary(
            intent => intent.Alias,
            intent => new KeyHolding
            {
                VenueId = venueIds[intent.VenueAlias],
                PersonId = personIds[intent.PersonAlias],
                SinceOn = intent.SinceOn,
                UntilOn = intent.UntilOn,
            },
            StringComparer.Ordinal
        );

        if (keyHoldings.Count > 0)
        {
            dbContext.KeyHoldings.AddRange(keyHoldings.Values);
            await dbContext.SaveChangesAsync(ct);
        }

        return keyHoldings.ToDictionary(
            entry => entry.Key,
            entry => entry.Value.Id,
            StringComparer.Ordinal
        );
    }

    private static async Task<Dictionary<string, int>> InsertBoardOfficesAsync(
        AppDbContext dbContext,
        ClubSeedBuilder recorded,
        IReadOnlyDictionary<string, int> roleIds,
        CancellationToken ct
    )
    {
        var offices = recorded.BoardOffices.ToDictionary(
            intent => intent.Alias,
            intent => new BoardOffice
            {
                Name = intent.Name,
                SortOrder = intent.SortOrder,
                ArchivedOn = intent.ArchivedOn,
                IsPublic = intent.IsPublic,
                Icon = intent.Icon,
                ImpliedRoleId = intent.ImpliedRoleAlias is { } roleAlias
                    ? SeedAliases.RequireId(roleIds, roleAlias, "Role")
                    : null,
            },
            StringComparer.Ordinal
        );

        if (offices.Count > 0)
        {
            dbContext.BoardOffices.AddRange(offices.Values);
            await dbContext.SaveChangesAsync(ct);
        }

        return offices.ToDictionary(
            entry => entry.Key,
            entry => entry.Value.Id,
            StringComparer.Ordinal
        );
    }

    private static async Task<Dictionary<string, int>> InsertBoardSeatsAsync(
        AppDbContext dbContext,
        ClubSeedBuilder recorded,
        IReadOnlyDictionary<string, int> boardOfficeIds,
        IReadOnlyDictionary<string, int> personIds,
        CancellationToken ct
    )
    {
        var seats = recorded.BoardSeats.ToDictionary(
            intent => intent.Alias,
            intent => new BoardSeat
            {
                BoardOfficeId = SeedAliases.RequireId(
                    boardOfficeIds,
                    intent.BoardOfficeAlias,
                    "BoardOffice"
                ),
                PersonId = SeedAliases.RequireId(personIds, intent.PersonAlias, "Person"),
                SinceOn = intent.SinceOn,
                UntilOn = intent.UntilOn,
            },
            StringComparer.Ordinal
        );

        if (seats.Count > 0)
        {
            dbContext.BoardSeats.AddRange(seats.Values);
            await dbContext.SaveChangesAsync(ct);
        }

        return seats.ToDictionary(
            entry => entry.Key,
            entry => entry.Value.Id,
            StringComparer.Ordinal
        );
    }

    private static async Task<Dictionary<string, int>> InsertCalendarEntriesAsync(
        AppDbContext dbContext,
        ClubSeedBuilder recorded,
        CalendarEntrySeedIds ids,
        CancellationToken ct
    )
    {
        var venueIds = ids.VenueIds;
        var groupIds = ids.GroupIds;
        var personIds = ids.PersonIds;
        var entries = recorded.CalendarEntries.ToDictionary(
            intent => intent.Alias,
            intent => new CalendarEntry
            {
                Title = intent.Title,
                Description = intent.Description,
                StartsAt = intent.StartsAt,
                EndsAt = intent.EndsAt,
                Kind = intent.Kind,
                Audience = intent.Audience.Audience,
                AudienceGroups =
                [
                    .. intent.Audience.GroupAliases.Select(alias => new CalendarEntryAudienceGroup
                    {
                        GroupId = SeedAliases.RequireId(groupIds, alias, "Group"),
                    }),
                ],
                AudiencePeople =
                [
                    .. intent.Audience.PersonAliases.Select(alias => new CalendarEntryAudiencePerson
                    {
                        PersonId = SeedAliases.RequireId(personIds, alias, "Person"),
                    }),
                ],
                VenueId = intent.VenueAlias is null
                    ? null
                    : SeedAliases.RequireId(venueIds, intent.VenueAlias, "Venue"),
                OwnerGroupId = intent.OwnerGroupAlias is null
                    ? null
                    : SeedAliases.RequireId(groupIds, intent.OwnerGroupAlias, "Group"),
                ParticipatingGroups =
                [
                    .. intent.ParticipatingGroupAliases.Select(alias => new CalendarEntryGroup
                    {
                        GroupId = SeedAliases.RequireId(groupIds, alias, "Group"),
                    }),
                ],
            },
            StringComparer.Ordinal
        );

        foreach (var intent in recorded.CalendarEntries)
            CalendarEntryAddOns.Attach(entries[intent.Alias], intent.AddOns);

        if (entries.Count > 0)
        {
            dbContext.CalendarEntries.AddRange(entries.Values);
            await dbContext.SaveChangesAsync(ct);
        }

        return entries.ToDictionary(
            entry => entry.Key,
            entry => entry.Value.Id,
            StringComparer.Ordinal
        );
    }

    private static async Task<Dictionary<string, int>> InsertEventsAsync(
        AppDbContext dbContext,
        ClubSeedBuilder recorded,
        IReadOnlyDictionary<string, int> venueIds,
        CancellationToken ct
    )
    {
        var entries = recorded.Events.ToDictionary(
            intent => intent.Alias,
            intent => new CalendarEntry
            {
                Title = intent.Title,
                Description = intent.Description,
                StartsAt = intent.StartsAt,
                EndsAt = intent.EndsAt,
                Kind = CalendarEntryKind.Event,
                Audience = CalendarEntryAudience.Club,
                AsksForResponse = false,
                VenueId = SeedAliases.RequireId(venueIds, intent.VenueAlias, "Venue"),
                Event = new Event
                {
                    Teaser = intent.Teaser,
                    DoorsOpenAt = intent.DoorsOpenAt,
                    AgeHint = intent.AgeHint,
                    PriceCents = intent.PriceCents,
                    PresaleStartsAt = intent.PresaleStartsAt,
                    TicketAvailability = intent.TicketAvailability,
                    CancelledAt = intent.CancelledAt,
                    PublishedAt = intent.Unpublished ? null : DefaultPublishedAt,
                    IsDressRehearsal = intent.IsDressRehearsal,
                    PresalePlaces =
                    [
                        .. recorded
                            .EventPresalePlaces.Where(place => place.EventAlias == intent.Alias)
                            .Select(
                                (place, index) =>
                                    new EventPresalePlace
                                    {
                                        VenueId = SeedAliases.RequireId(
                                            venueIds,
                                            place.VenueAlias,
                                            "Venue"
                                        ),
                                        SortOrder = index,
                                    }
                            ),
                    ],
                },
            },
            StringComparer.Ordinal
        );

        if (entries.Count > 0)
        {
            dbContext.CalendarEntries.AddRange(entries.Values);
            await dbContext.SaveChangesAsync(ct);
        }

        return entries.ToDictionary(
            entry => entry.Key,
            entry => entry.Value.Id,
            StringComparer.Ordinal
        );
    }

    private static async Task<Dictionary<string, int>> InsertAttendanceResponsesAsync(
        AppDbContext dbContext,
        ClubSeedBuilder recorded,
        AddOnHostSeedIds hosts,
        IReadOnlyDictionary<string, int> personIds,
        CancellationToken ct
    )
    {
        var responses = recorded.AttendanceResponses.ToDictionary(
            intent => intent.Alias,
            intent => new AttendanceResponse
            {
                CalendarEntryId = hosts.CalendarEntryIdOf(intent.CalendarEntryAlias),
                AnnouncementId = hosts.AnnouncementIdOf(intent.AnnouncementAlias),
                PersonId = SeedAliases.RequireId(personIds, intent.PersonAlias, "Person"),
                Answer = intent.Answer,
                IsRecordedOnBehalf = intent.RecordedByAlias is not null,
                RecordedByPersonId = intent.RecordedByAlias is { } recordedByAlias
                    ? SeedAliases.RequireId(personIds, recordedByAlias, "Person")
                    : null,
            },
            StringComparer.Ordinal
        );

        if (responses.Count > 0)
        {
            dbContext.AttendanceResponses.AddRange(responses.Values);
            dbContext.AttendanceResponseChanges.AddRange(
                responses
                    .Values.Where(response => response.CalendarEntryId is not null)
                    .Select(response => new AttendanceResponseChange
                    {
                        CalendarEntryId = response.CalendarEntryId!.Value,
                        PersonId = response.PersonId,
                        Answer = response.Answer,
                    })
            );
            await dbContext.SaveChangesAsync(ct);
        }

        return responses.ToDictionary(
            entry => entry.Key,
            entry => entry.Value.Id,
            StringComparer.Ordinal
        );
    }

    private static string OptionKey(string pollAlias, string label) => $"{pollAlias}:{label}";

    private static async Task<Dictionary<string, Poll>> InsertCalendarPollsAsync(
        AppDbContext dbContext,
        ClubSeedBuilder recorded,
        AddOnHostSeedIds hosts,
        IReadOnlyDictionary<string, int> personIds,
        CancellationToken ct
    )
    {
        var polls = recorded.Polls.ToDictionary(
            intent => intent.Alias,
            intent => new Poll
            {
                CalendarEntryId = hosts.CalendarEntryIdOf(intent.CalendarEntryAlias),
                AnnouncementId = hosts.AnnouncementIdOf(intent.AnnouncementAlias),
                Position = intent.Position,
                Question = intent.Question,
                AllowsMultipleChoices = intent.AllowsMultipleChoices,
                IsAnonymous = intent.IsAnonymous,
                VotesUntil = intent.VotesUntil,
                ClosedAt = intent.ClosedAt,
                ClosedByPersonId = ClosedByIdOf(personIds, intent.ClosedByAlias),
                Options =
                [
                    .. intent.Options.Select(
                        (label, position) => new PollOption { Label = label, Position = position }
                    ),
                ],
            },
            StringComparer.Ordinal
        );

        if (polls.Count > 0)
        {
            dbContext.Polls.AddRange(polls.Values);
            await dbContext.SaveChangesAsync(ct);
        }

        return polls;
    }

    private static int? ClosedByIdOf(
        IReadOnlyDictionary<string, int> personIds,
        string? closedByAlias
    ) => closedByAlias is null ? null : SeedAliases.RequireId(personIds, closedByAlias, "Person");

    private static async Task InsertCalendarPollVotesAsync(
        AppDbContext dbContext,
        ClubSeedBuilder recorded,
        IReadOnlyDictionary<string, Poll> polls,
        IReadOnlyDictionary<string, int> personIds,
        CancellationToken ct
    )
    {
        if (recorded.PollVotes.Count == 0)
            return;

        dbContext.PollVotes.AddRange(
            recorded.PollVotes.Select(intent =>
            {
                var poll = polls[intent.PollAlias];
                return new PollVote
                {
                    PollId = poll.Id,
                    PollOptionId = poll
                        .Options.Single(option => option.Label == intent.OptionLabel)
                        .Id,
                    PersonId = SeedAliases.RequireId(personIds, intent.PersonAlias, "Person"),
                };
            })
        );
        await dbContext.SaveChangesAsync(ct);
    }

    private static async Task<Dictionary<string, int>> InsertCalendarSignUpListsAsync(
        AppDbContext dbContext,
        ClubSeedBuilder recorded,
        AddOnHostSeedIds hosts,
        IReadOnlyDictionary<string, int> personIds,
        CancellationToken ct
    )
    {
        var lists = recorded.SignUpLists.ToDictionary(
            intent => intent.Alias,
            intent => new SignUpList
            {
                CalendarEntryId = hosts.CalendarEntryIdOf(intent.CalendarEntryAlias),
                AnnouncementId = hosts.AnnouncementIdOf(intent.AnnouncementAlias),
                Position = intent.Position,
                Title = intent.Title,
                Hint = intent.Hint,
                SignUpUntil = intent.SignUpUntil,
                ClosedAt = intent.ClosedAt,
                ClosedByPersonId = ClosedByIdOf(personIds, intent.ClosedByAlias),
            },
            StringComparer.Ordinal
        );

        if (lists.Count > 0)
        {
            dbContext.SignUpLists.AddRange(lists.Values);
            await dbContext.SaveChangesAsync(ct);
        }

        return lists.ToDictionary(list => list.Key, list => list.Value.Id, StringComparer.Ordinal);
    }

    private static async Task<(
        Dictionary<string, int> Schedules,
        Dictionary<string, int> Steps
    )> InsertCalendarDaySchedulesAsync(
        AppDbContext dbContext,
        ClubSeedBuilder recorded,
        IReadOnlyDictionary<string, int> calendarEntryIds,
        CancellationToken ct
    )
    {
        var schedules = recorded.CalendarDaySchedules.ToDictionary(
            intent => intent.Alias,
            intent => new CalendarDaySchedule
            {
                CalendarEntryId = SeedAliases.RequireId(
                    calendarEntryIds,
                    intent.CalendarEntryAlias,
                    "CalendarEntry"
                ),
                Position = intent.Position,
                Title = intent.Title,
            },
            StringComparer.Ordinal
        );

        if (schedules.Count > 0)
        {
            dbContext.CalendarDaySchedules.AddRange(schedules.Values);
            await dbContext.SaveChangesAsync(ct);
        }

        var scheduleIds = schedules.ToDictionary(
            schedule => schedule.Key,
            schedule => schedule.Value.Id,
            StringComparer.Ordinal
        );
        var steps = recorded.CalendarDayScheduleSteps.ToDictionary(
            intent => intent.Alias,
            intent => new CalendarDayScheduleStep
            {
                DayScheduleId = SeedAliases.RequireId(
                    scheduleIds,
                    intent.DayScheduleAlias,
                    "CalendarDaySchedule"
                ),
                Day = intent.Day,
                Time = intent.Time,
                Text = intent.Text,
            },
            StringComparer.Ordinal
        );

        foreach (var step in steps.Values)
        {
            dbContext.CalendarDayScheduleSteps.Add(step);
            await dbContext.SaveChangesAsync(ct);
        }

        return (
            scheduleIds,
            steps.ToDictionary(step => step.Key, step => step.Value.Id, StringComparer.Ordinal)
        );
    }

    private static async Task<Dictionary<string, int>> InsertCalendarSignUpLinesAsync(
        AppDbContext dbContext,
        ClubSeedBuilder recorded,
        IReadOnlyDictionary<string, int> signUpListIds,
        IReadOnlyDictionary<string, int> personIds,
        CancellationToken ct
    )
    {
        var lines = recorded.SignUpLines.ToDictionary(
            intent => intent.Alias,
            intent => new SignUpLine
            {
                SignUpListId = SeedAliases.RequireId(
                    signUpListIds,
                    intent.SignUpListAlias,
                    "SignUpList"
                ),
                PersonId = SeedAliases.RequireId(personIds, intent.PersonAlias, "Person"),
                Text = intent.Text,
            },
            StringComparer.Ordinal
        );

        foreach (var line in lines.Values)
        {
            dbContext.SignUpLines.Add(line);
            await dbContext.SaveChangesAsync(ct);
        }

        return lines.ToDictionary(line => line.Key, line => line.Value.Id, StringComparer.Ordinal);
    }

    private sealed record AnnouncementLoanSeedIds(
        AddOnHostSeedIds Hosts,
        IReadOnlyDictionary<string, int> PollIds,
        IReadOnlyDictionary<string, int> SignUpListIds
    );

    private sealed record CalendarEntrySeedIds(
        IReadOnlyDictionary<string, int> VenueIds,
        IReadOnlyDictionary<string, int> GroupIds,
        IReadOnlyDictionary<string, int> PersonIds
    );
}
