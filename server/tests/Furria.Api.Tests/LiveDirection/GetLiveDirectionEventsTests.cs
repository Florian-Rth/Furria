using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.LiveDirection;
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
public sealed class GetLiveDirectionEventsTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public GetLiveDirectionEventsTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_ListTheLiveEveningFirstThenComingThenPast_When_TheRegieOpensTheList()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        var kinderball = ctx.Club.Events.IdOf(Kinderball);
        var hidden = ctx.Club.Events.IdOf(Hidden);
        await PlacedActsAsync(planner, gala, "Einmarsch");
        await PlacedActsAsync(planner, kinderball, "Kindergarde");
        await PlacedActsAsync(planner, hidden, "Hausgarde");
        await StartedAsync(regie, kinderball);

        var (response, result) = await regie.GETAsync<
            GetLiveDirectionEvents,
            GetLiveDirectionEventsResponse
        >();

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(
            [
                (kinderball, LiveDirectionEventState.Live),
                (gala, LiveDirectionEventState.CanGoLive),
                (hidden, LiveDirectionEventState.TrialOnly),
                (ctx.Club.Events.IdOf(SummerParty), LiveDirectionEventState.NoOrder),
                (ctx.Club.Events.IdOf(PastBall), LiveDirectionEventState.NoOrder),
            ],
            result.Events.Select(summary => (summary.EventId, summary.State))
        );
    }
}
