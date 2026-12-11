using System.Net;
using System.Net.Http.Json;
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

public sealed class PostEventTests : IClassFixture<ApiTestFixture>
{
    private const string ValidationField = "request";
    private const string ClubChatId = "120363000000000001@g.us";
    private const string FirstGala = "1. Prunksitzung";
    private const string Teaser = "Der närrische Höhepunkt der Session.";
    private const string Description = "Garde, Bütt und Elferrat.";
    private const string AgeHint = "ab 16 Jahren";
    private const int PriceCents = 2_200;

    private static readonly DateOnly JoinedIn2017 = new(2017, 9, 1);
    private static readonly DateOnly ArchivedIn2026 = new(2026, 6, 30);
    private static readonly TimeOnly DoorsOpenAt = new(17, 30);

    private static readonly DateTimeOffset AtTheFirstGala = new(
        2027,
        1,
        16,
        18,
        11,
        0,
        TimeSpan.Zero
    );
    private static readonly DateTimeOffset AtTheRehearsal = new(
        2027,
        1,
        16,
        14,
        0,
        0,
        TimeSpan.Zero
    );
    private static readonly DateTimeOffset RehearsalEnds = new(
        2027,
        1,
        16,
        19,
        0,
        0,
        TimeSpan.Zero
    );
    private static readonly DateTimeOffset PresaleStarts = new(2026, 12, 1, 9, 0, 0, TimeSpan.Zero);

    private readonly ApiTestFixture _fixture;

    public PostEventTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_WriteAPublicClubEntryOfKindEvent_When_TheKeyHolderCreatesTheEvent()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildClubAsync(ct);
        var venueId = ctx.Club.Venues.IdOf("buergerhaus");

        var (response, result) = await CreateAsync(ctx, "vera", Gala(venueId));

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        await ctx
            .Expected.CalendarEntry(result.EventId)
            .ToHaveTitle(FirstGala)
            .CalendarEntry(result.EventId)
            .ToHaveKind(CalendarEntryKind.Event)
            .CalendarEntry(result.EventId)
            .ToHaveAudience(CalendarEntryAudience.Club)
            .CalendarEntry(result.EventId)
            .ToBeClubOwned()
            .CalendarEntry(result.EventId)
            .ToCarryNoParticipatingGroup()
            .CalendarEntry(result.EventId)
            .ToAskForResponse(false)
            .CalendarEntry(result.EventId)
            .ToHaveVenue(venueId)
            .CalendarEntry(result.EventId)
            .ToHavePeriod(AtTheFirstGala, null)
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_WarnAboutTheVenueAndStillWrite_When_AnotherEntryHoldsItAtThatTime()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildClubAsync(ct);

        var (response, result) = await CreateAsync(
            ctx,
            "vera",
            Gala(ctx.Club.Venues.IdOf("buergerhaus"))
        );

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var collision = Assert.Single(result.VenueCollisions);
        Assert.Equal(ctx.Club.CalendarEntries.IdOf("rehearsal"), collision.CalendarEntryId);
        await ctx.Expected.Event(result.EventId).ToHaveTeaser(Teaser).AssertAsync(ct);
    }

    [Fact]
    public async Task Should_RefuseTheVenue_When_ItIsArchived()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildClubAsync(ct);

        var (response, _) = await CreateAsync(
            ctx,
            "vera",
            Gala(ctx.Club.Venues.IdOf("altes-lager"))
        );

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
        var failures = await ReadFailuresAsync(response, ct);
        Assert.Equal(
            ["Ein archivierter Ort kann nicht mehr gewählt werden."],
            failures[ValidationField]
        );
    }

    [Fact]
    public async Task Should_WriteAnUnpublishedDressRehearsal_When_TheKeyHolderCreatesOne()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildClubAsync(ct);
        var venueId = ctx.Club.Venues.IdOf("baeckerei");

        var (response, result) = await CreateAsync(
            ctx,
            "vera",
            DressRehearsal(venueId, "2. Generalprobe")
        );

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        await ctx
            .Expected.CalendarEntry(result.EventId)
            .ToHaveTitle("2. Generalprobe")
            .CalendarEntry(result.EventId)
            .ToHaveKind(CalendarEntryKind.Event)
            .CalendarEntry(result.EventId)
            .ToHaveAudience(CalendarEntryAudience.Club)
            .CalendarEntry(result.EventId)
            .ToHaveVenue(venueId)
            .Event(result.EventId)
            .ToBeDressRehearsal(true)
            .Event(result.EventId)
            .ToBeUnpublished()
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_NameItGeneralprobe_When_ADressRehearsalComesWithoutTitle()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildClubAsync(ct);

        var (response, result) = await CreateAsync(
            ctx,
            "vera",
            DressRehearsal(ctx.Club.Venues.IdOf("baeckerei"), " ")
        );

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        await ctx
            .Expected.CalendarEntry(result.EventId)
            .ToHaveTitle("Generalprobe")
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_KeepItAnEvent_When_TheRequestLeavesTheMarkOut()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildClubAsync(ct);

        var (_, result) = await CreateAsync(ctx, "vera", Gala(ctx.Club.Venues.IdOf("baeckerei")));

        await ctx.Expected.Event(result.EventId).ToBeDressRehearsal(false).AssertAsync(ct);
    }

    [Fact]
    public async Task Should_RefuseTicketsAndPublicFacts_When_ADressRehearsalCarriesThem()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildClubAsync(ct);
        var venueId = ctx.Club.Venues.IdOf("baeckerei");

        var (response, _) = await CreateAsync(
            ctx,
            "vera",
            DressRehearsal(venueId, "Generalprobe") with
            {
                PriceCents = PriceCents,
                PresaleVenueIds = [venueId],
            }
        );

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
        var failures = await ReadFailuresAsync(response, ct);
        Assert.Equal(
            ["Eine Generalprobe hat keine Karten und keine öffentlichen Angaben."],
            failures[ValidationField]
        );
    }

    [Fact]
    public async Task Should_PushTheClubAndPostIntoTheClubGroup_When_ADressRehearsalIsNotified()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildClubAsync(ct);
        await _fixture.LinkClubWhatsAppGroupAsync(ClubChatId, ct);
        var devices = await DevicesAsync(ctx, ct);

        var (response, result) = await CreateAsync(
            ctx,
            "vera",
            DressRehearsal(ctx.Club.Venues.IdOf("baeckerei"), "") with
            {
                Notify = true,
            }
        );

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        await _fixture.PushesDrainedAsync(ct);
        var push = Assert.Single(PushesAt(_fixture, devices.Ilka));
        Assert.Equal(
            ("Generalprobe", $"/calendar/{result.EventId}"),
            (push.GetProperty("title").GetString(), UrlOf(push))
        );
        Assert.Empty(PushesAt(_fixture, devices.Vera));
        await _fixture.WhatsAppOutboxDrainedAsync(ct);
        var sent = Assert.Single(_fixture.Waha.Sent);
        Assert.Equal(
            $"🎭 `FCC · GENERALPROBE`\n*Generalprobe*\nSa 16.1. · 19:11 Uhr · Bäckerei Schmidt\n\n_Vera Anstalter_\n↗ {ApiTestFixture.ClubAppBaseUrl}/calendar/{result.EventId}",
            sent.Text
        );
    }

    [Fact]
    public async Task Should_StaySilent_When_ADressRehearsalIsNotNotified()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildClubAsync(ct);
        await _fixture.LinkClubWhatsAppGroupAsync(ClubChatId, ct);
        var devices = await DevicesAsync(ctx, ct);

        var (response, _) = await CreateAsync(
            ctx,
            "vera",
            DressRehearsal(ctx.Club.Venues.IdOf("baeckerei"), "")
        );

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        await _fixture.PushesDrainedAsync(ct);
        Assert.Empty(PushesAt(_fixture, devices.Ilka));
        Assert.Empty(await _fixture.WhatsAppOutboxAsync(ct));
    }

    [Fact]
    public async Task Should_RefuseNotifying_When_TheEventIsNoDressRehearsal()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildClubAsync(ct);

        var (response, _) = await CreateAsync(
            ctx,
            "vera",
            Gala(ctx.Club.Venues.IdOf("buergerhaus")) with
            {
                Notify = true,
            }
        );

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal(
            ["Angekündigt wird beim Anlegen nur eine Generalprobe."],
            (await ReadFailuresAsync(response, ct))["notify"]
        );
    }

    private static PostEventRequest DressRehearsal(int venueId, string title) =>
        new()
        {
            Title = title,
            StartsAt = AtTheFirstGala,
            DoorsOpenAt = null,
            VenueId = venueId,
            Teaser = "",
            Description = null,
            AgeHint = null,
            PriceCents = null,
            PresaleStartsAt = null,
            PresaleVenueIds = [],
            IsDressRehearsal = true,
        };

    private static PostEventRequest Gala(int venueId) =>
        new()
        {
            Title = FirstGala,
            StartsAt = AtTheFirstGala,
            DoorsOpenAt = DoorsOpenAt,
            VenueId = venueId,
            Teaser = Teaser,
            Description = Description,
            AgeHint = AgeHint,
            PriceCents = PriceCents,
            PresaleStartsAt = PresaleStarts,
            PresaleVenueIds = [],
        };

    private static async Task<TestResult<PostEventResponse>> CreateAsync(
        SeededContext ctx,
        string alias,
        PostEventRequest request
    )
    {
        var client = await ctx.Identity.ClientForAsync(
            alias,
            TestContext.Current.CancellationToken
        );
        return await client.POSTAsync<PostEvent, PostEventRequest, PostEventResponse>(request);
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
                            .AddPerson("ilka", "Ilka", "Kalender")
                            .AddAccount("ilka")
                            .AddMembership("ilka-first", "ilka", JoinedIn2017)
                    )
                    .Roles(roles =>
                        roles
                            .AddRoleWithHolder(
                                "veranstaltungen",
                                "vera-veranstaltungen",
                                "Veranstaltungen",
                                "vera",
                                FurriaPermissions.EventsManage
                            )
                            .AddRoleWithHolder(
                                "terminpflege",
                                "ilka-terminpflege",
                                "Terminpflege",
                                "ilka",
                                FurriaPermissions.CalendarManageClub
                            )
                    )
                    .Club(club =>
                        club.AddVenue("buergerhaus", "Bürgerhaus")
                            .AddVenue("altes-lager", "Altes Lager", archivedOn: ArchivedIn2026)
                            .AddVenue("baeckerei", "Bäckerei Schmidt")
                            .AddCalendarEntry(
                                "rehearsal",
                                "Generalprobe",
                                AtTheRehearsal,
                                RehearsalEnds,
                                kind: CalendarEntryKind.Plain,
                                venueAlias: "buergerhaus"
                            )
                    ),
            ct
        );

    private static async Task<Devices> DevicesAsync(SeededContext ctx, CancellationToken ct)
    {
        var run = Guid.NewGuid().ToString("N");

        return new(
            await SubscribedDeviceAsync(ctx, "vera", $"vera-{run}", ct),
            await SubscribedDeviceAsync(ctx, "ilka", $"ilka-{run}", ct)
        );
    }

    private static async Task<IDictionary<string, List<string>>> ReadFailuresAsync(
        HttpResponseMessage response,
        CancellationToken ct
    )
    {
        var payload = await response.Content.ReadFromJsonAsync<ErrorResponse>(ct);
        return payload?.Errors
            ?? throw new InvalidOperationException("The failure response carried no errors.");
    }

    private sealed record Devices(string Vera, string Ilka);
}
