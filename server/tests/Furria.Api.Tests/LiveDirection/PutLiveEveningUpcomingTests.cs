using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Acts;
using Furria.Core.Club;
using Furria.Core.LiveDirection;
using Furria.Tests.Common;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.LiveDirection.LiveDirectionSeeds;
using static Furria.Api.Tests.LiveDirection.LiveDirectionSteps;
using static Furria.Api.Tests.RunningOrders.RunningOrderSeeds;
using static Furria.Api.Tests.RunningOrders.RunningOrderSteps;

namespace Furria.Api.Tests.LiveDirection;

[SeedsAliases]
public sealed class PutLiveEveningUpcomingTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public PutLiveEveningUpcomingTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_ReorderTheRealOrder_When_TheRegieMovesActsStillToCome()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        var acts = await PlacedActsAsync(planner, gala, "Einmarsch", "Garde", "Finale");
        var evening = await AdvancedAsync(regie, await StartedAsync(regie, gala));

        var (response, result) = await ReplaceUpcomingAsync(regie, evening, acts[2], acts[1]);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.True(result.Evening!.Version > evening.Version);
        Assert.Equal(
            [
                (acts[0], LiveLineState.OnStage),
                (acts[2], LiveLineState.Next),
                (acts[1], LiveLineState.Coming),
            ],
            result.Lines.Select(line => (line.ActId, line.State))
        );
        await ctx
            .Expected.RunningOrder(gala)
            .ToPlaceInOrder(acts[0], acts[2], acts[1])
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_LeaveTheActUnplacedInTheOrder_When_TheRegieTakesItOut()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        var acts = await PlacedActsAsync(planner, gala, "Einmarsch", "Garde", "Finale");
        var evening = await StartedAsync(regie, gala);

        var (_, result) = await ReplaceUpcomingAsync(regie, evening, acts[0], acts[2]);

        Assert.Equal([acts[0], acts[2]], result.Lines.Select(line => line.ActId));
        Assert.Contains(result.AddableActs, act => act.ActId == acts[1]);
        await ctx
            .Expected.RunningOrder(gala)
            .ToPlaceInOrder(acts[0], acts[2])
            .RunningOrder(gala)
            .ToHaveAppearancesOf([.. acts])
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_PlaceTheAct_When_TheRegieAddsOneThePlannersCouldPlace()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        var acts = await PlacedActsAsync(planner, gala, "Einmarsch", "Finale");
        var tombola = await CreateActAsync(planner, "Tombola");
        var evening = await StartedAsync(regie, gala);

        var (_, result) = await ReplaceUpcomingAsync(regie, evening, acts[0], tombola, acts[1]);

        Assert.Equal([acts[0], tombola, acts[1]], result.Lines.Select(line => line.ActId));
        Assert.DoesNotContain(result.AddableActs, act => act.ActId == tombola);
        await ctx
            .Expected.RunningOrder(gala)
            .ToPlaceInOrder(acts[0], tombola, acts[1])
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_LeaveTheRealOrderAlone_When_AProbelaufIsChanged()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        var acts = await PlacedActsAsync(planner, gala, "Einmarsch", "Garde", "Finale");
        var before = (await GetRunningOrderAsync(planner, gala)).Result;
        var evening = await StartedAsync(regie, gala, trial: true);

        var (_, result) = await ReplaceUpcomingAsync(regie, evening, acts[2], acts[0]);

        Assert.Equal([acts[2], acts[0]], result.Lines.Select(line => line.ActId));
        await ctx
            .Expected.RunningOrder(gala)
            .ToHaveVersion(before.Version)
            .RunningOrder(gala)
            .ToPlaceInOrder([.. acts])
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_MakeAnOpenPlannerDraftMeetAChange_When_TheRegieChangesTheRealOrder()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        var acts = await PlacedActsAsync(planner, gala, "Einmarsch", "Finale");
        await ConfirmAsync(planner, gala, true);
        var draft = (await GetRunningOrderAsync(planner, gala)).Result;
        var evening = await StartedAsync(regie, gala);
        await ReplaceUpcomingAsync(regie, evening, acts[1], acts[0]);

        var (response, _) = await SaveAsync(
            planner,
            gala,
            draft.Version,
            [Line(acts[0], 0), Line(acts[1], 1)]
        );

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        await ctx.Expected.RunningOrder(gala).ToBeChangedSinceConfirmed().AssertAsync(ct);
    }

    [Fact]
    public async Task Should_RefuseTheChange_When_ItMovesAnActAlreadyOnStage()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        var acts = await PlacedActsAsync(planner, gala, "Einmarsch", "Garde", "Finale");
        var evening = await AdvancedAsync(regie, await StartedAsync(regie, gala));

        var (response, _) = await ReplaceUpcomingAsync(regie, evening, acts[1], acts[0], acts[2]);

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
        Assert.Equal("Dieser Teil des Abends ist schon gelaufen.", await RefusalOfAsync(response));
    }

    [Fact]
    public async Task Should_RefuseTheAct_When_ThePlannersCouldNotPlaceItThisEvening()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        var acts = await PlacedActsAsync(planner, gala, "Einmarsch");
        var archived = await CreateActAsync(planner, "Alte Rede");
        await planner.PUTAsync<PutActArchived, PutActArchivedRequest>(
            new() { ActId = archived, Archived = true }
        );
        var evening = await StartedAsync(regie, gala);

        var (response, _) = await ReplaceUpcomingAsync(regie, evening, acts[0], archived);

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
        Assert.Equal(
            "Ein archivierter Auftritt lässt sich nicht neu einplanen.",
            await RefusalOfAsync(response)
        );
    }

    [Fact]
    public async Task Should_RefuseTheAct_When_ItBelongsToAnotherSession()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        var acts = await PlacedActsAsync(planner, gala, "Einmarsch");
        var nextSession = await CreateActAsync(
            planner,
            "Gardetanz",
            ctx.Groups.Groups.IdOf(Garde),
            sessionYear: ClubSession.RelevantYearOf(_fixture.Today) + 1
        );
        var evening = await StartedAsync(regie, gala);

        var (response, _) = await ReplaceUpcomingAsync(regie, evening, nextSession, acts[0]);

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
        Assert.Equal(
            "Dieser Auftritt gehört zu einer anderen Session als die Veranstaltung.",
            await RefusalOfAsync(response)
        );
    }

    [Fact]
    public async Task Should_RefuseTheAct_When_ItDoesNotExist()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        var acts = await PlacedActsAsync(planner, gala, "Einmarsch");
        var evening = await StartedAsync(regie, gala);

        var (response, _) = await ReplaceUpcomingAsync(regie, evening, acts[0], int.MaxValue);

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
        Assert.Equal("Diesen Auftritt gibt es nicht.", await RefusalOfAsync(response));
    }

    [Fact]
    public async Task Should_AnswerConflict_When_AnotherDeviceChangedTheEveningMeanwhile()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        var acts = await PlacedActsAsync(planner, gala, "Einmarsch", "Garde", "Finale");
        var started = await StartedAsync(regie, gala);
        await AdvancedAsync(regie, started);

        var (response, _) = await ReplaceUpcomingAsync(regie, started, acts[2], acts[1]);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
    }

    [Fact]
    public async Task Should_AnswerNotFound_When_TheEveningWasTakenBack()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        var acts = await PlacedActsAsync(planner, gala, "Einmarsch", "Finale");
        var started = await StartedAsync(regie, gala);
        await BackAsync(regie, started);

        var (response, _) = await ReplaceUpcomingAsync(regie, started, acts[1], acts[0]);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Should_RefuseTheChange_When_TheEveningHasEnded()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        var acts = await PlacedActsAsync(planner, gala, "Einmarsch", "Finale");
        var started = await StartedAsync(regie, gala);
        var (_, ended) = await EndAsync(regie, started);

        var (response, _) = await ReplaceUpcomingAsync(regie, ended.Evening!, acts[1], acts[0]);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
    }
}
