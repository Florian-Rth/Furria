using System.Net;
using Furria.Application.LiveDirection;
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
public sealed class StartLiveEveningTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public StartLiveEveningTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_GoLiveWithNothingOnStage_When_TheRegieStartsTheEvening()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        var acts = await PlacedActsAsync(planner, gala, "Einmarsch", "Garde", "Finale");

        var (response, result) = await StartAsync(regie, gala);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(LiveDirectionEventState.Live, result.State);
        Assert.Equal(LiveEveningPhase.BeforeFirst, result.Evening!.Phase);
        Assert.False(result.Evening.Trial);
        Assert.Equal(acts, result.Lines.Select(line => line.ActId));
        Assert.Equal(
            [LiveLineState.Next, LiveLineState.Coming, LiveLineState.Coming],
            result.Lines.Select(line => line.State)
        );
    }

    [Fact]
    public async Task Should_RefuseNamingTheLiveEvening_When_AnotherEveningIsLive()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        var kinderball = ctx.Club.Events.IdOf(Kinderball);
        await PlacedActsAsync(planner, gala, "Einmarsch");
        await PlacedActsAsync(planner, kinderball, "Kindergarde");
        await StartedAsync(regie, gala);

        var (response, _) = await StartAsync(regie, kinderball);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        Assert.Contains("1. Prunksitzung", await RefusalOfAsync(response));
    }

    [Fact]
    public async Task Should_RunAProbelauf_When_AnotherEveningIsLive()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        var kinderball = ctx.Club.Events.IdOf(Kinderball);
        await PlacedActsAsync(planner, gala, "Einmarsch");
        await PlacedActsAsync(planner, kinderball, "Kindergarde");
        await StartedAsync(regie, gala);

        var (response, result) = await StartAsync(regie, kinderball, trial: true);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(LiveDirectionEventState.TrialLive, result.State);
        Assert.True(result.Evening!.Trial);
    }

    [Fact]
    public async Task Should_RunOnlyAsProbelauf_When_TheEventIsInPreparation()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var hidden = ctx.Club.Events.IdOf(Hidden);
        await PlacedActsAsync(planner, hidden, "Einmarsch");

        var (realResponse, _) = await StartAsync(regie, hidden);
        var (trialResponse, _) = await StartAsync(regie, hidden, trial: true);

        Assert.Equal(HttpStatusCode.UnprocessableEntity, realResponse.StatusCode);
        Assert.Equal(HttpStatusCode.OK, trialResponse.StatusCode);
    }

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public async Task Should_Refuse_When_NoActIsPlaced(bool trial)
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        var einmarsch = await CreateActAsync(planner, "Einmarsch");
        await SavedAsync(planner, gala, null, [Line(einmarsch, null)]);

        var (response, _) = await StartAsync(regie, gala, trial);

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
    }

    [Fact]
    public async Task Should_Refuse_When_TheEventIsCancelled()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var cancelled = ctx.Club.Events.IdOf(Cancelled);
        await PlacedActsAsync(planner, cancelled, "Einmarsch");

        var (response, _) = await StartAsync(regie, cancelled, trial: true);

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
    }

    [Fact]
    public async Task Should_EndTheProbelauf_When_TheRealEveningStartsOnTheSameEvent()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        await PlacedActsAsync(planner, gala, "Einmarsch", "Garde");
        var trial = await StartedAsync(regie, gala, trial: true);
        await AdvancedAsync(regie, trial);

        var (response, result) = await StartAsync(regie, gala);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.False(result.Evening!.Trial);
        Assert.NotEqual(trial.LiveEveningId, result.Evening.LiveEveningId);
        Assert.Equal(LiveEveningPhase.BeforeFirst, result.Evening.Phase);
    }

    [Fact]
    public async Task Should_AnswerTheRunningEvening_When_LiveStartenIsPressedAgain()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        await PlacedActsAsync(planner, gala, "Einmarsch", "Garde");
        var started = await AdvancedAsync(regie, await StartedAsync(regie, gala));

        var (response, result) = await StartAsync(regie, gala);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(started, result.Evening);
    }

    [Fact]
    public async Task Should_RefuseAProbelauf_When_TheEventIsLive()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        await PlacedActsAsync(planner, gala, "Einmarsch");
        await StartedAsync(regie, gala);

        var (response, _) = await StartAsync(regie, gala, trial: true);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
    }

    [Fact]
    public async Task Should_StartAFreshEvening_When_TheEndedEveningIsStartedAgain()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        await PlacedActsAsync(planner, gala, "Einmarsch");
        var (_, ended) = await EndAsync(regie, await StartedAsync(regie, gala));

        var (response, result) = await StartAsync(regie, gala);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(LiveEveningPhase.EndedEarly, ended.Evening!.Phase);
        Assert.Equal(LiveEveningPhase.BeforeFirst, result.Evening!.Phase);
    }

    [Fact]
    public async Task Should_KeepTheProbelaufOrder_When_ThePlannersChangeTheOrder()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        var acts = await PlacedActsAsync(planner, gala, "Einmarsch", "Garde");
        await StartedAsync(regie, gala, trial: true);
        var (_, order) = await GetRunningOrderAsync(planner, gala);
        await SavedAsync(planner, gala, order.Version, [Line(acts[1], 0)]);

        var (_, result) = await GetEventAsync(regie, gala);

        Assert.Equal(acts, result.Lines.Select(line => line.ActId));
    }
}
