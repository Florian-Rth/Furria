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
public sealed class EndLiveEveningTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public EndLiveEveningTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_LeaveTheUnplayedActsUnmarked_When_LiveBeendenIsPressed()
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

        var (response, result) = await EndAsync(regie, evening);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(LiveEveningPhase.EndedEarly, result.Evening!.Phase);
        Assert.Equal(LiveDirectionEventState.CanGoLive, result.State);
        Assert.Equal(
            [LiveLineState.Done, LiveLineState.Done, LiveLineState.Coming],
            result.Lines.Select(line => line.State)
        );
    }

    [Fact]
    public async Task Should_LetAnotherEveningGoLive_When_TheLiveOneEnded()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        var kinderball = ctx.Club.Events.IdOf(Kinderball);
        await PlacedActsAsync(planner, gala, "Einmarsch");
        await PlacedActsAsync(planner, kinderball, "Kindergarde");
        await EndAsync(regie, await StartedAsync(regie, gala));

        var (response, _) = await StartAsync(regie, kinderball);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }
}
