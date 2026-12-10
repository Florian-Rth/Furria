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
public sealed class GetLiveDirectionEventTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public GetLiveDirectionEventTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_ShowTheOrderWithNothingMarked_When_TheEveningIsNotLive()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        var acts = await PlacedActsAsync(planner, gala, "Einmarsch", "Finale");

        var (response, result) = await GetEventAsync(regie, gala);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(LiveDirectionEventState.CanGoLive, result.State);
        Assert.Null(result.Evening);
        Assert.Equal(acts, result.Lines.Select(line => line.ActId));
        Assert.All(result.Lines, line => Assert.Equal(LiveLineState.Coming, line.State));
    }

    [Fact]
    public async Task Should_OfferOnlyAProbelauf_When_TheEventIsInPreparation()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        var hidden = ctx.Club.Events.IdOf(Hidden);
        await PlacedActsAsync(planner, hidden, "Einmarsch");

        var (_, result) = await GetEventAsync(regie, hidden);

        Assert.Equal(LiveDirectionEventState.TrialOnly, result.State);
    }

    [Fact]
    public async Task Should_SayThereIsNoOrder_When_NoActIsPlaced()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);

        var (_, result) = await GetEventAsync(regie, gala);

        Assert.Equal(LiveDirectionEventState.NoOrder, result.State);
        Assert.Empty(result.Lines);
    }
}
