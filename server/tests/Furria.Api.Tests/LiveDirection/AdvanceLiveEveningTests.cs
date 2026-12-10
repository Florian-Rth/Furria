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
public sealed class AdvanceLiveEveningTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public AdvanceLiveEveningTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_PutTheFirstActOnStage_When_WeiterIsPressedAfterTheStart()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        await PlacedActsAsync(planner, gala, "Einmarsch", "Garde", "Finale");
        var started = await StartedAsync(regie, gala);

        var (response, result) = await NextAsync(regie, started);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(LiveEveningPhase.OnStage, result.Evening!.Phase);
        Assert.True(result.Evening.Version > started.Version);
        Assert.Equal(
            [LiveLineState.OnStage, LiveLineState.Next, LiveLineState.Coming],
            result.Lines.Select(line => line.State)
        );
    }

    [Fact]
    public async Task Should_MoveOneStepOnly_When_TwoDevicesPressWeiterAtOnce()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        await PlacedActsAsync(planner, gala, "Einmarsch", "Garde", "Finale");
        var started = await StartedAsync(regie, gala);
        var first = await AdvancedAsync(regie, started);

        var (response, result) = await NextAsync(regie, started);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(first, result.Evening);
        Assert.Equal(LiveLineState.OnStage, result.Lines[0].State);
    }

    [Fact]
    public async Task Should_EndTheEveningWithEveryActDone_When_WeiterIsPressedOnTheLastAct()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        await PlacedActsAsync(planner, gala, "Einmarsch", "Finale");
        var evening = await StartedAsync(regie, gala);
        evening = await AdvancedAsync(regie, evening);
        evening = await AdvancedAsync(regie, evening);

        var (_, result) = await NextAsync(regie, evening);

        Assert.Equal(LiveEveningPhase.Finished, result.Evening!.Phase);
        Assert.Equal(_fixture.TimeProvider.GetUtcNow(), result.Evening.EndedAt);
        Assert.Equal(LiveDirectionEventState.CanGoLive, result.State);
        Assert.All(result.Lines, line => Assert.Equal(LiveLineState.Done, line.State));
    }

    [Fact]
    public async Task Should_AnswerNotFound_When_TheEveningWasTakenBack()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        await PlacedActsAsync(planner, gala, "Einmarsch");
        var started = await StartedAsync(regie, gala);
        await BackAsync(regie, started);

        var (response, _) = await NextAsync(regie, started);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }
}
