using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Events;
using Furria.Application.Authorization;
using Furria.Core.Club;
using Furria.Core.Events;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Push.SubscribedDevices;

namespace Furria.Api.Tests.Events;

public sealed class PutEventTests : IClassFixture<ApiTestFixture>
{
    private const string FirstGala = "1. Prunksitzung";
    private const string RenamedGala = "Große Prunksitzung";
    private const string Teaser = "Der närrische Höhepunkt der Session.";
    private const string NewTeaser = "Fünf Stunden Bütt, Garde und Elferrat.";

    private const string ClubChatId = "120363000000000001@g.us";

    private const int UnknownVenueId = 999_999;

    private static readonly DateOnly JoinedIn2017 = new(2017, 9, 1);
    private static readonly TimeOnly DoorsOpenAt = new(17, 0);

    private static readonly DateTimeOffset Now = new(2027, 1, 10, 12, 0, 0, TimeSpan.Zero);
    private static readonly DateTimeOffset AtTheFirstGala = new(
        2027,
        1,
        16,
        18,
        11,
        0,
        TimeSpan.Zero
    );
    private static readonly DateTimeOffset AtTheMovedGala = new(
        2027,
        1,
        30,
        18,
        11,
        0,
        TimeSpan.Zero
    );
    private static readonly DateTimeOffset AtTheMeeting = new(2027, 1, 20, 19, 0, 0, TimeSpan.Zero);
    private static readonly DateTimeOffset PresaleStarted = new(
        2026,
        12,
        1,
        9,
        0,
        0,
        TimeSpan.Zero
    );
    private static readonly DateTimeOffset PresaleAhead = new(2027, 1, 12, 9, 0, 0, TimeSpan.Zero);

    private readonly ApiTestFixture _fixture;

    public PutEventTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_ForgetTheAvailability_When_ThePresaleStartMovesAhead()
    {
        var ct = TestContext.Current.CancellationToken;

        await _fixture.AtInstantAsync(
            Now,
            async () =>
            {
                var ctx = await BuildClubAsync(ct);
                var eventId = ctx.Club.Events.IdOf("first-gala");

                var (response, _) = await EditAsync(
                    ctx,
                    "vera",
                    Moved(eventId, ctx.Club.Venues.IdOf("festzelt"), PresaleAhead)
                );

                Assert.Equal(HttpStatusCode.OK, response.StatusCode);
                await ctx
                    .Expected.Event(eventId)
                    .ToStartPresaleAt(PresaleAhead)
                    .Event(eventId)
                    .ToHaveTicketAvailability(TicketAvailability.Available)
                    .AssertAsync(ct);
            }
        );
    }

    [Theory]
    [InlineData("alte-post")]
    [InlineData(null)]
    public async Task Should_KeepThePlaces_When_APickedPlaceIsArchivedOrUnknown(string? venueAlias)
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildClubAsync(ct);
        var eventId = ctx.Club.Events.IdOf("first-gala");
        var festzelt = ctx.Club.Venues.IdOf("festzelt");
        var refused = venueAlias is null ? UnknownVenueId : ctx.Club.Venues.IdOf(venueAlias);

        var (response, _) = await EditAsync(
            ctx,
            "vera",
            Moved(eventId, festzelt, PresaleStarted) with
            {
                PresaleVenueIds = [ctx.Club.Venues.IdOf("sparkasse"), refused],
            }
        );

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
        await ctx.Expected.Event(eventId).ToSellAt(festzelt).AssertAsync(ct);
    }

    [Fact]
    public async Task Should_MoveTheDressRehearsal_When_ItKeepsToItsKeyFacts()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildClubAsync(ct);
        var eventId = ctx.Club.Events.IdOf("dress-rehearsal");
        var festzelt = ctx.Club.Venues.IdOf("festzelt");

        var (response, _) = await EditAsync(ctx, "vera", DressRehearsalMoved(eventId, festzelt));

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        await ctx
            .Expected.CalendarEntry(eventId)
            .ToHaveTitle("2. Generalprobe")
            .CalendarEntry(eventId)
            .ToHaveVenue(festzelt)
            .CalendarEntry(eventId)
            .ToHavePeriod(AtTheMovedGala, null)
            .Event(eventId)
            .ToBeDressRehearsal(true)
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_RefuseTicketsAndPublicFacts_When_TheDressRehearsalIsGivenThem()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildClubAsync(ct);
        var eventId = ctx.Club.Events.IdOf("dress-rehearsal");

        var (response, _) = await EditAsync(
            ctx,
            "vera",
            DressRehearsalMoved(eventId, ctx.Club.Venues.IdOf("festzelt")) with
            {
                Teaser = NewTeaser,
                DoorsOpenAt = DoorsOpenAt,
            }
        );

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
        await ctx.Expected.Event(eventId).ToHaveTeaser("").AssertAsync(ct);
    }

    [Fact]
    public async Task Should_RefuseAnEmptyTeaser_When_TheEventIsNoDressRehearsal()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildClubAsync(ct);
        var eventId = ctx.Club.Events.IdOf("first-gala");

        var (response, _) = await EditAsync(
            ctx,
            "vera",
            Moved(eventId, ctx.Club.Venues.IdOf("festzelt"), PresaleStarted) with
            {
                Teaser = "",
            }
        );

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
        await ctx.Expected.Event(eventId).ToHaveTeaser(Teaser).AssertAsync(ct);
    }

    [Theory]
    [InlineData(true, false)]
    [InlineData(false, true)]
    public async Task Should_PushTheClubButThePlanner_When_TheAnnouncedDressRehearsalMovesInTimeOrPlace(
        bool moves,
        bool changesVenue
    )
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildClubAsync(ct);
        var eventId = await CreateNotifiedDressRehearsalAsync(ctx, ct);
        await _fixture.PushesDrainedAsync(ct);
        var devices = await DevicesAsync(ctx, ct);

        var (response, _) = await EditAsync(
            ctx,
            "vera",
            DressRehearsalMoved(
                eventId,
                ctx.Club.Venues.IdOf(changesVenue ? "festzelt" : "baeckerei")
            ) with
            {
                StartsAt = moves ? AtTheMovedGala : AtTheFirstGala,
            }
        );

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        await _fixture.PushesDrainedAsync(ct);
        var push = Assert.Single(PushesAt(_fixture, devices.Max));
        Assert.Equal(
            ("Geändert: 2. Generalprobe", $"/calendar/{eventId}"),
            (push.GetProperty("title").GetString(), UrlOf(push))
        );
        Assert.Empty(PushesAt(_fixture, devices.Vera));
    }

    [Fact]
    public async Task Should_PushNobody_When_TheDressRehearsalWasNeverAnnounced()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildClubAsync(ct);
        var devices = await DevicesAsync(ctx, ct);
        var eventId = ctx.Club.Events.IdOf("dress-rehearsal");

        var (response, _) = await EditAsync(
            ctx,
            "vera",
            DressRehearsalMoved(eventId, ctx.Club.Venues.IdOf("festzelt"))
        );

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        await _fixture.PushesDrainedAsync(ct);
        Assert.Empty(PushesAt(_fixture, devices.Max));
    }

    [Fact]
    public async Task Should_PushNobody_When_TheAnnouncedDressRehearsalKeepsItsTimeAndPlace()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildClubAsync(ct);
        var eventId = await CreateNotifiedDressRehearsalAsync(ctx, ct);
        await _fixture.PushesDrainedAsync(ct);
        var devices = await DevicesAsync(ctx, ct);

        await EditAsync(
            ctx,
            "vera",
            DressRehearsalMoved(eventId, ctx.Club.Venues.IdOf("baeckerei")) with
            {
                StartsAt = AtTheFirstGala,
            }
        );

        await _fixture.PushesDrainedAsync(ct);
        Assert.Empty(PushesAt(_fixture, devices.Max));
    }

    [Fact]
    public async Task Should_PushNobody_When_AnEventMoves()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildClubAsync(ct);
        var devices = await DevicesAsync(ctx, ct);
        var eventId = ctx.Club.Events.IdOf("first-gala");

        var (response, _) = await EditAsync(
            ctx,
            "vera",
            Moved(eventId, ctx.Club.Venues.IdOf("festzelt"), PresaleStarted)
        );

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        await _fixture.PushesDrainedAsync(ct);
        Assert.Empty(PushesAt(_fixture, devices.Max));
    }

    [Fact]
    public async Task Should_KeepTheClubGroupPostInStep_When_ANotifiedDressRehearsalMoves()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildClubAsync(ct);
        await _fixture.LinkClubWhatsAppGroupAsync(ClubChatId, ct);
        var eventId = await CreateNotifiedDressRehearsalAsync(ctx, ct);
        await _fixture.WhatsAppOutboxDrainedAsync(ct);
        var post = Assert.Single(_fixture.Waha.Sent);

        await EditAsync(
            ctx,
            "vera",
            DressRehearsalMoved(eventId, ctx.Club.Venues.IdOf("festzelt"))
        );

        await _fixture.WhatsAppOutboxDrainedAsync(ct);
        var edit = Assert.Single(_fixture.Waha.Sent, sent => sent.Kind == "edit");
        Assert.Equal(post.MessageId, edit.MessageId);
        Assert.StartsWith("🎭 `FCC · GENERALPROBE`\n*2. Generalprobe*", edit.Text);
        var reply = Assert.Single(_fixture.Waha.Sent, sent => sent.ReplyTo is not null);
        Assert.Equal(
            (post.MessageId, "🕒 `FCC · VERSCHOBEN`\nNeu: Sa 30.1. · 19:11 Uhr · Festzelt"),
            (reply.ReplyTo, reply.Text)
        );
    }

    private static async Task<int> CreateNotifiedDressRehearsalAsync(
        SeededContext ctx,
        CancellationToken ct
    )
    {
        var client = await ctx.Identity.ClientForAsync("vera", ct);
        var (response, result) = await client.POSTAsync<
            PostEvent,
            PostEventRequest,
            PostEventResponse
        >(
            new PostEventRequest
            {
                Title = "Generalprobe",
                StartsAt = AtTheFirstGala,
                DoorsOpenAt = null,
                VenueId = ctx.Club.Venues.IdOf("baeckerei"),
                Teaser = "",
                Description = null,
                AgeHint = null,
                PriceCents = null,
                PresaleStartsAt = null,
                PresaleVenueIds = [],
                IsDressRehearsal = true,
                Notify = true,
            }
        );
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        return result.EventId;
    }

    private static async Task<Devices> DevicesAsync(SeededContext ctx, CancellationToken ct)
    {
        var run = Guid.NewGuid().ToString("N");

        return new(
            await SubscribedDeviceAsync(ctx, "vera", $"vera-{run}", ct),
            await SubscribedDeviceAsync(ctx, "max", $"max-{run}", ct)
        );
    }

    private static PutEventRequest DressRehearsalMoved(int eventId, int venueId) =>
        new()
        {
            EventId = eventId,
            Title = "2. Generalprobe",
            StartsAt = AtTheMovedGala,
            DoorsOpenAt = null,
            VenueId = venueId,
            Teaser = "",
            Description = null,
            AgeHint = null,
            PriceCents = null,
            PresaleStartsAt = null,
            PresaleVenueIds = [],
        };

    private static PutEventRequest Moved(
        int eventId,
        int venueId,
        DateTimeOffset presaleStartsAt
    ) =>
        new()
        {
            EventId = eventId,
            Title = RenamedGala,
            StartsAt = AtTheMovedGala,
            DoorsOpenAt = DoorsOpenAt,
            VenueId = venueId,
            Teaser = NewTeaser,
            Description = null,
            AgeHint = null,
            PriceCents = null,
            PresaleStartsAt = presaleStartsAt,
            PresaleVenueIds = [],
        };

    private static async Task<TestResult<PutEventResponse>> EditAsync(
        SeededContext ctx,
        string alias,
        PutEventRequest request
    )
    {
        var client = await ctx.Identity.ClientForAsync(
            alias,
            TestContext.Current.CancellationToken
        );
        return await client.PUTAsync<PutEvent, PutEventRequest, PutEventResponse>(request);
    }

    private Task<SeededContext> BuildClubAsync(CancellationToken ct) =>
        _fixture.BuildAsync(
            builder =>
                builder
                    .Identity(identity =>
                        identity
                            .AddPerson("vera", "Vera", "Anstalter")
                            .AddAccount("vera")
                            .AddMembership("vera-first", "vera", JoinedIn2017)
                            .AddPerson("max", "Max", "Mitglied")
                            .AddAccount("max")
                            .AddMembership("max-first", "max", JoinedIn2017)
                    )
                    .Roles(roles =>
                        roles.AddRoleWithHolder(
                            "veranstaltungen",
                            "vera-veranstaltungen",
                            "Veranstaltungen",
                            "vera",
                            FurriaPermissions.EventsManage
                        )
                    )
                    .Club(club =>
                        club.AddVenue("buergerhaus", "Bürgerhaus")
                            .AddVenue("festzelt", "Festzelt")
                            .AddVenue("baeckerei", "Bäckerei Schmidt")
                            .AddVenue("sparkasse", "Sparkasse")
                            .AddVenue(
                                "alte-post",
                                "Alte Post",
                                archivedOn: new DateOnly(2026, 1, 1)
                            )
                            .AddEvent(
                                "first-gala",
                                FirstGala,
                                AtTheFirstGala,
                                "buergerhaus",
                                Teaser,
                                ageHint: "ab 16 Jahren",
                                priceCents: 2_200,
                                presaleStartsAt: PresaleStarted,
                                ticketAvailability: TicketAvailability.SoldOut
                            )
                            .AddEventPresalePlace("first-gala", "festzelt")
                            .AddDressRehearsal("dress-rehearsal", AtTheFirstGala, "baeckerei")
                            .AddCalendarEntry("club-meeting", "Vereinssitzung", AtTheMeeting)
                    ),
            ct
        );

    private sealed record Devices(string Vera, string Max);
}
