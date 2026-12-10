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
public sealed class StepBackLiveEveningTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public StepBackLiveEveningTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_TakeLiveStartenBack_When_ZurueckIsPressedBeforeTheFirstAct()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        await PlacedActsAsync(planner, gala, "Einmarsch");
        var started = await StartedAsync(regie, gala);

        var (response, result) = await BackAsync(regie, started);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Null(result.Evening);
        Assert.Equal(LiveDirectionEventState.CanGoLive, result.State);
    }

    [Fact]
    public async Task Should_PutThePreviousActBackOnStage_When_ZurueckIsPressed()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        await PlacedActsAsync(planner, gala, "Einmarsch", "Garde", "Finale");
        var evening = await StartedAsync(regie, gala);
        evening = await AdvancedAsync(regie, evening);
        evening = await AdvancedAsync(regie, evening);

        var (_, result) = await BackAsync(regie, evening);

        Assert.Equal(
            [LiveLineState.OnStage, LiveLineState.Next, LiveLineState.Coming],
            result.Lines.Select(line => line.State)
        );
    }

    [Fact]
    public async Task Should_ReopenWithTheLastAct_When_ZurueckIsPressedAfterTheEnd()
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
        evening = await AdvancedAsync(regie, evening);

        var (_, result) = await BackAsync(regie, evening);

        Assert.Equal(LiveDirectionEventState.Live, result.State);
        Assert.Equal(LiveEveningPhase.OnStage, result.Evening!.Phase);
        Assert.Null(result.Evening.EndedAt);
        Assert.Equal(
            [LiveLineState.Done, LiveLineState.OnStage],
            result.Lines.Select(line => line.State)
        );
    }

    [Fact]
    public async Task Should_RefuseNamingTheLiveEvening_When_ZurueckReopensWhileAnotherIsLive()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        var kinderball = ctx.Club.Events.IdOf(Kinderball);
        await PlacedActsAsync(planner, gala, "Einmarsch");
        await PlacedActsAsync(planner, kinderball, "Kindergarde");
        var (_, ended) = await EndAsync(regie, await StartedAsync(regie, gala));
        await StartedAsync(regie, kinderball);

        var (response, _) = await BackAsync(regie, ended.Evening!);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        Assert.Contains("Kinderball", await RefusalOfAsync(response));
    }
}
