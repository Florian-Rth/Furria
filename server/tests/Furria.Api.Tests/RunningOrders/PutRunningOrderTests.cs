using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.ActKinds;
using Furria.Api.Endpoints.Acts;
using Furria.Api.Endpoints.Groups;
using Furria.Api.Endpoints.RunningOrders;
using Furria.Core.Club;
using Furria.Core.LiveDirection;
using Furria.Core.RunningOrders;
using Furria.Tests.Common;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.LiveDirection.LiveDirectionSeeds;
using static Furria.Api.Tests.LiveDirection.LiveDirectionSteps;
using static Furria.Api.Tests.RunningOrders.RunningOrderSeeds;
using static Furria.Api.Tests.RunningOrders.RunningOrderSteps;
using static Furria.Api.Tests.Studio.StudioSeeds;
using static Furria.Api.Tests.Studio.StudioSteps;

namespace Furria.Api.Tests.RunningOrders;

[SeedsAliases]
public sealed class PutRunningOrderTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public PutRunningOrderTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_ReturnConflict_When_TheVersionIsStale()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(PlannerWithGala(_fixture.Today), ct);
        var client = await ctx.Identity.ClientForAsync(Planner, ct);
        var eventId = ctx.Club.Events.IdOf(Gala);
        var einmarsch = await CreateActAsync(client, "Einmarsch");
        var first = await SavedAsync(client, eventId, null, [Line(einmarsch, 0)]);
        await SavedAsync(client, eventId, first.Version, [Line(einmarsch, null)]);

        var (stale, _) = await SaveAsync(client, eventId, first.Version, [Line(einmarsch, 0)]);
        var (blind, _) = await SaveAsync(client, eventId, null, [Line(einmarsch, 0)]);

        Assert.Equal(HttpStatusCode.Conflict, stale.StatusCode);
        Assert.Equal(HttpStatusCode.Conflict, blind.StatusCode);
        await ctx.Expected.RunningOrder(eventId).ToHaveVersion(2).AssertAsync(ct);
    }

    [Theory]
    [InlineData("duplicate-act", "Jeder Auftritt steht nur einmal im Ablauf.")]
    [InlineData("gap", "Die Reihenfolge hat Lücken oder doppelte Plätze.")]
    [InlineData("split-block", "Die Auftritte eines Blocks stehen direkt hintereinander.")]
    [InlineData("unplaced-block", "Jeder Auftritt eines Blocks braucht einen Platz im Ablauf.")]
    [InlineData("unplaced-pin", "Eine festgesetzte Zeile braucht einen Platz im Ablauf.")]
    [InlineData(
        "rule-subject-missing",
        "Eine Regel nennt einen Auftritt, der nicht im Ablauf steht."
    )]
    public async Task Should_RefuseTheState_When_ItBreaksTheShapeOfARunningOrder(
        string breach,
        string refusal
    )
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(PlannerWithGala(_fixture.Today), ct);
        var client = await ctx.Identity.ClientForAsync(Planner, ct);
        var eventId = ctx.Club.Events.IdOf(Gala);
        var a = await CreateActAsync(client, "Einmarsch");
        var b = await CreateActAsync(client, "Gardetanz");
        var c = await CreateActAsync(client, "Finale");
        IReadOnlyList<RunningOrderRuleDataDto> rules = [];
        IReadOnlyList<RunningOrderLineDataDto> lines = breach switch
        {
            "duplicate-act" => [Line(a, 0), Line(a, 1)],
            "gap" => [Line(a, 0), Line(b, 2)],
            "split-block" => [Line(a, 0, blockKey: 1), Line(b, 1), Line(c, 2, blockKey: 1)],
            "unplaced-block" => [Line(a, 0, blockKey: 1), Line(b, null, blockKey: 1)],
            "unplaced-pin" => [Line(a, 0), Line(b, null, pinned: true)],
            _ => [Line(a, 0), Line(b, 1)],
        };
        if (breach == "rule-subject-missing")
            rules = [Rule(RunningOrderRuleKind.Before, a, c)];

        var (response, _) = await SaveAsync(client, eventId, null, lines, rules);

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
        Assert.Equal(refusal, await RefusalOfAsync(response));
        await ctx.Expected.RunningOrder(eventId).ToNotExist().AssertAsync(ct);
    }

    [Fact]
    public async Task Should_KeepAnArchivedActButRefuseANewOne_When_TheOrderIsSaved()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(PlannerWithGala(_fixture.Today), ct);
        var client = await ctx.Identity.ClientForAsync(Planner, ct);
        var eventId = ctx.Club.Events.IdOf(Gala);
        var planned = await CreateActAsync(client, "Einmarsch");
        var unplanned = await CreateActAsync(client, "Tombola");
        var first = await SavedAsync(client, eventId, null, [Line(planned, 0)]);
        foreach (var actId in new[] { planned, unplanned })
            await client.PUTAsync<PutActArchived, PutActArchivedRequest>(
                new() { ActId = actId, Archived = true }
            );

        var (kept, keptResult) = await SaveAsync(
            client,
            eventId,
            first.Version,
            [Line(planned, null)]
        );
        var (added, _) = await SaveAsync(
            client,
            eventId,
            keptResult.Version,
            [Line(planned, 0), Line(unplanned, 1)]
        );

        Assert.Equal(HttpStatusCode.OK, kept.StatusCode);
        Assert.Equal(HttpStatusCode.UnprocessableEntity, added.StatusCode);
        Assert.Equal(
            "Ein archivierter Auftritt lässt sich nicht neu einplanen.",
            await RefusalOfAsync(added)
        );
    }

    [Fact]
    public async Task Should_MarkTheOrderChanged_When_ItWasConfirmedBefore()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(PlannerWithGala(_fixture.Today), ct);
        var client = await ctx.Identity.ClientForAsync(Planner, ct);
        var eventId = ctx.Club.Events.IdOf(Gala);
        var einmarsch = await CreateActAsync(client, "Einmarsch");
        var first = await SavedAsync(client, eventId, null, [Line(einmarsch, 0)]);
        await client.PUTAsync<
            PutRunningOrderConfirmation,
            PutRunningOrderConfirmationRequest,
            PutRunningOrderConfirmationResponse
        >(new() { EventId = eventId, Confirmed = true });

        var result = await SavedAsync(client, eventId, first.Version, [Line(einmarsch, null)]);

        Assert.NotNull(result.ConfirmedAt);
        Assert.True(result.ChangedSinceConfirmed);
    }

    [Fact]
    public async Task Should_RefuseTheAct_When_ItBelongsToAnotherSessionThanTheEvening()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(PlannerWithGala(_fixture.Today), ct);
        var client = await ctx.Identity.ClientForAsync(Planner, ct);
        var eventId = ctx.Club.Events.IdOf(Gala);
        var nextSession = ClubSession.RelevantYearOf(_fixture.Today) + 1;
        var tanz = await CreateActAsync(
            client,
            "Gardetanz",
            ctx.Groups.Groups.IdOf(Garde),
            sessionYear: nextSession
        );

        var (response, _) = await SaveAsync(client, eventId, null, [Line(tanz, 0)]);

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
        Assert.Equal(
            "Dieser Auftritt gehört zu einer anderen Session als die Veranstaltung.",
            await RefusalOfAsync(response)
        );
    }

    [Fact]
    public async Task Should_NameTheKeptApartKind_When_TwoOfItsActsFollowEachOther()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(PlannerWithGala(_fixture.Today) + HonoursKeptApart, ct);
        var client = await ctx.Identity.ClientForAsync(Planner, ct);
        var honour = ctx.Groups.ActKinds.IdOf(Honour);
        var jubilare = await CreateActAsync(client, "Ehrung der Jubilare", actKindId: honour);
        var orden = await CreateActAsync(client, "Ordensverleihung", actKindId: honour);

        var saved = await SavedAsync(
            client,
            ctx.Club.Events.IdOf(Gala),
            null,
            [Line(jubilare, 0), Line(orden, 1)]
        );

        var finding = Assert.Single(saved.Findings);
        Assert.Equal((FindingKind.MustRuleBroken, (int?)honour), (finding.Kind, finding.ActKindId));
        Assert.Equal(saved.Lines.Select(line => line.LineId), finding.LineIds);
        var kept = Assert.Single(saved.SpreadKinds);
        Assert.Equal(
            (honour, "Ehrung", RuleStrength.Must, false),
            (kept.ActKindId, kept.Name, kept.Spread, kept.Paused)
        );
    }

    [Fact]
    public async Task Should_LetTheKindFollowItselfOnlyThatEvening_When_TheEveningPausesIt()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(PlannerWithGala(_fixture.Today) + HonoursKeptApart, ct);
        var client = await ctx.Identity.ClientForAsync(Planner, ct);
        var honour = ctx.Groups.ActKinds.IdOf(Honour);
        var gala = ctx.Club.Events.IdOf(Gala);
        var jubilare = await CreateActAsync(client, "Ehrung der Jubilare", actKindId: honour);
        var orden = await CreateActAsync(client, "Ordensverleihung", actKindId: honour);
        IReadOnlyList<RunningOrderLineDataDto> honours = [Line(jubilare, 0), Line(orden, 1)];

        var paused = await SavedAsync(client, gala, null, honours, pausedActKindIds: [honour]);
        var elsewhere = await SavedAsync(client, ctx.Club.Events.IdOf(SummerParty), null, honours);

        Assert.Empty(paused.Findings);
        Assert.True(Assert.Single(paused.SpreadKinds).Paused);
        var (_, reread) = await client.GETAsync<
            GetRunningOrder,
            GetRunningOrderRequest,
            GetRunningOrderResponse
        >(new() { EventId = gala });
        Assert.True(Assert.Single(reread.SpreadKinds).Paused);
        Assert.Equal(honour, Assert.Single(elsewhere.Findings).ActKindId);
        Assert.False(Assert.Single(elsewhere.SpreadKinds).Paused);
    }

    [Fact]
    public async Task Should_LeaveThePauseOut_When_TheKindIsNotKeptApart()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(PlannerWithGala(_fixture.Today), ct);
        var client = await ctx.Identity.ClientForAsync(Planner, ct);
        var dance = ctx.Groups.ActKinds.IdOf(DanceKind);
        var gala = ctx.Club.Events.IdOf(Gala);
        await SavedAsync(client, gala, null, [], pausedActKindIds: [dance]);

        await client.PUTAsync<PutActKind, PutActKindRequest>(
            new()
            {
                ActKindId = dance,
                Name = "Tanz",
                Spread = RuleStrength.Must,
            }
        );

        var (_, order) = await client.GETAsync<
            GetRunningOrder,
            GetRunningOrderRequest,
            GetRunningOrderResponse
        >(new() { EventId = gala });
        Assert.False(Assert.Single(order.SpreadKinds).Paused);
    }

    [Fact]
    public async Task Should_RefuseThePause_When_ItsActKindIsUnknown()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(PlannerWithGala(_fixture.Today), ct);
        var client = await ctx.Identity.ClientForAsync(Planner, ct);
        var tanz = await CreateActAsync(client, "Gardetanz", ctx.Groups.Groups.IdOf(Garde));

        var (response, _) = await SaveAsync(
            client,
            ctx.Club.Events.IdOf(Gala),
            null,
            [Line(tanz, 0)],
            pausedActKindIds: [int.MaxValue]
        );

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
        Assert.Equal("Diese Art gibt es nicht.", await RefusalOfAsync(response));
    }

    [Fact]
    public async Task Should_PlaceAFreshActNamedAfterTheGroup_When_TheGroupHasNoActYet()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(PlannerWithGala(_fixture.Today), ct);
        var client = await ctx.Identity.ClientForAsync(Planner, ct);
        var garde = ctx.Groups.Groups.IdOf(Garde);

        var saved = await SavedAsync(
            client,
            ctx.Club.Events.IdOf(Gala),
            null,
            [GroupLine(garde, 0)]
        );

        var act = Assert.Single(saved.Lines).Act;
        Assert.Equal(("Tanzgarde", (int?)garde), (act.Name, act.Group?.GroupId));
        await ctx
            .Expected.Act(act.ActId)
            .ToBelongTo(garde)
            .Act(act.ActId)
            .ToHaveActKind(ctx.Groups.ActKinds.IdOf(DanceKind))
            .Act(act.ActId)
            .ToBelongToSession(ClubSession.RelevantYearOf(_fixture.Today.AddDays(GalaInDays)))
            .Act(act.ActId)
            .ToWishExactly()
            .Act(act.ActId)
            .ToFollowNoAct()
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_PlaceTheGroupsAct_When_TheGroupHasExactlyOne()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(PlannerWithGala(_fixture.Today), ct);
        var client = await ctx.Identity.ClientForAsync(Planner, ct);
        var garde = ctx.Groups.Groups.IdOf(Garde);
        var gardetanz = await CreateActAsync(client, "Gardetanz", garde);
        var archived = await CreateActAsync(client, "Alter Tanz", garde);
        await client.PUTAsync<PutActArchived, PutActArchivedRequest>(
            new() { ActId = archived, Archived = true }
        );

        var saved = await SavedAsync(
            client,
            ctx.Club.Events.IdOf(Gala),
            null,
            [GroupLine(garde, 0)]
        );

        Assert.Equal(gardetanz, Assert.Single(saved.Lines).Act.ActId);
        var (_, acts) = await client.GETAsync<GetActs, GetActsRequest, GetActsResponse>(new());
        Assert.Equal(2, acts.Acts.Count);
    }

    [Fact]
    public async Task Should_AskForTheAct_When_TheGroupHasSeveral()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(PlannerWithGala(_fixture.Today), ct);
        var client = await ctx.Identity.ClientForAsync(Planner, ct);
        var eventId = ctx.Club.Events.IdOf(Gala);
        var garde = ctx.Groups.Groups.IdOf(Garde);
        await CreateActAsync(client, "Gardetanz", garde);
        await CreateActAsync(client, "Showtanz", garde);

        var (response, _) = await SaveAsync(client, eventId, null, [GroupLine(garde, 0)]);

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
        Assert.Equal(
            "Diese Gruppe hat mehrere Auftritte in der Session. Wähle einen davon.",
            await RefusalOfAsync(response)
        );
        await ctx.Expected.RunningOrder(eventId).ToNotExist().AssertAsync(ct);
    }

    [Theory]
    [InlineData("unknown", "Diese Gruppe gibt es nicht mehr im Verzeichnis.")]
    [InlineData("archived", "Eine archivierte Gruppe lässt sich nicht einplanen.")]
    [InlineData("management", "Eine Verwaltungsgruppe lässt sich nicht einplanen.")]
    public async Task Should_RefuseTheGroupAndMakeNoAct_When_ItCannotAppear(
        string kind,
        string refusal
    )
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            PlannerWithGala(_fixture.Today) + WithManagementGroup,
            ct
        );
        var client = await ctx.Identity.ClientForAsync(Planner, ct);
        var eventId = ctx.Club.Events.IdOf(Gala);
        var groupId = kind switch
        {
            "unknown" => int.MaxValue,
            "archived" => ctx.Groups.Groups.IdOf(ArchivedGroup),
            _ => ctx.Groups.Groups.IdOf(BoardGroup),
        };

        var (response, _) = await SaveAsync(
            client,
            eventId,
            null,
            [GroupLine(ctx.Groups.Groups.IdOf(Garde), 0), GroupLine(groupId, 1)]
        );

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
        Assert.Equal(refusal, await RefusalOfAsync(response));
        var (_, acts) = await client.GETAsync<GetActs, GetActsRequest, GetActsResponse>(new());
        Assert.Empty(acts.Acts);
        await ctx.Expected.RunningOrder(eventId).ToNotExist().AssertAsync(ct);
    }

    [Fact]
    public async Task Should_MakeNoActForTheGroup_When_TheSaveIsRefusedLater()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(PlannerWithGala(_fixture.Today), ct);
        var client = await ctx.Identity.ClientForAsync(Planner, ct);
        var einmarsch = await CreateActAsync(client, "Einmarsch");

        var (response, _) = await SaveAsync(
            client,
            ctx.Club.Events.IdOf(Gala),
            null,
            [GroupLine(ctx.Groups.Groups.IdOf(Garde), 0), Line(einmarsch, 2)]
        );

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
        var (_, acts) = await client.GETAsync<GetActs, GetActsRequest, GetActsResponse>(new());
        Assert.Equal(["Einmarsch"], acts.Acts.Select(act => act.Name));
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task Should_RefuseTheLine_When_ItNamesNotExactlyOneOfActAndGroup(bool both)
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(PlannerWithGala(_fixture.Today), ct);
        var client = await ctx.Identity.ClientForAsync(Planner, ct);
        var einmarsch = await CreateActAsync(client, "Einmarsch");
        var line = GroupLine(ctx.Groups.Groups.IdOf(Garde), 0) with
        {
            ActId = both ? einmarsch : null,
            GroupId = both ? ctx.Groups.Groups.IdOf(Garde) : null,
        };

        var (response, _) = await SaveAsync(client, ctx.Club.Events.IdOf(Gala), null, [line]);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Should_MakeOneAct_When_TwoEveningsPlaceTheGroupAtOnce()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            PlannerWithGala(
                _fixture.Today,
                club =>
                    club.AddEvent(
                        SecondGala,
                        "2. Prunksitzung",
                        ClubClock.At(_fixture.Today.AddDays(GalaInDays + 1), new TimeOnly(19, 11)),
                        "buergerhaus"
                    )
            ),
            ct
        );
        var first = await ctx.Identity.ClientForAsync(Planner, ct);
        var second = await ctx.Identity.SignInAgainAsync(Planner, ct);
        var garde = ctx.Groups.Groups.IdOf(Garde);

        var responses = await _fixture.WhileGroupIsLockedAsync(
            garde,
            waitingSessions: 2,
            () =>
                Task.WhenAll(
                    SaveAsync(first, ctx.Club.Events.IdOf(Gala), null, [GroupLine(garde, 0)]),
                    SaveAsync(second, ctx.Club.Events.IdOf(SecondGala), null, [GroupLine(garde, 0)])
                ),
            ct
        );

        Assert.All(responses, saved => Assert.Equal(HttpStatusCode.OK, saved.Response.StatusCode));
        Assert.Single(responses.Select(saved => saved.Result.Lines.Single().Act.ActId).Distinct());
    }

    [Fact]
    public async Task Should_RefuseANewlyPlacedAct_When_ItsGroupIsAManagementGroup()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(PlannerWithGala(_fixture.Today), ct);
        var client = await ctx.Identity.ClientForAsync(Planner, ct);
        var garde = ctx.Groups.Groups.IdOf(Garde);
        var gardetanz = await CreateActAsync(client, "Gardetanz", garde);
        var manager = await ctx.Identity.ManagingLoginClientAsync(ct);
        var switchedOff = await manager.PUTAsync<PutGroupInfo, PutGroupInfoRequest>(
            new()
            {
                GroupId = garde,
                Description = "",
                IsRecruiting = false,
                GroupKindId = null,
                FoundedYear = null,
                Tone = null,
                Icon = null,
                IsManagementGroup = true,
            }
        );
        switchedOff.EnsureSuccessStatusCode();

        var (response, _) = await SaveAsync(
            client,
            ctx.Club.Events.IdOf(Gala),
            null,
            [Line(gardetanz, 0)]
        );

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
        Assert.Equal(
            "Eine Verwaltungsgruppe lässt sich nicht einplanen.",
            await RefusalOfAsync(response)
        );
    }

    [Fact]
    public async Task Should_RefuseMovingAPlayedAct_When_TheEveningIsLive()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        var acts = await PlacedActsAsync(planner, gala, "Einmarsch", "Garde", "Finale");
        await AdvancedAsync(regie, await StartedAsync(regie, gala));
        var (_, order) = await GetRunningOrderAsync(planner, gala);

        var (response, _) = await SaveAsync(
            planner,
            gala,
            order.Version,
            [Line(acts[1], 0), Line(acts[0], 1), Line(acts[2], 2)]
        );

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
        Assert.Equal("Dieser Teil des Abends ist schon gelaufen.", await RefusalOfAsync(response));
    }

    [Fact]
    public async Task Should_ReorderTheActsStillToCome_When_TheEveningIsLive()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        var acts = await PlacedActsAsync(planner, gala, "Einmarsch", "Garde", "Finale");
        var evening = await AdvancedAsync(regie, await StartedAsync(regie, gala));
        var (_, order) = await GetRunningOrderAsync(planner, gala);

        var (response, _) = await SaveAsync(
            planner,
            gala,
            order.Version,
            [Line(acts[0], 0), Line(acts[2], 1), Line(acts[1], 2)]
        );
        var (_, live) = await GetEventAsync(regie, gala);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal([acts[0], acts[2], acts[1]], live.Lines.Select(line => line.ActId));
        Assert.Equal(LiveLineState.Next, live.Lines[1].State);
        Assert.True(live.Evening!.Version > evening.Version);
    }
}
