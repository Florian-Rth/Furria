using System.Net;
using Furria.Api.Endpoints.LiveDirection;
using Furria.Core.LiveDirection;
using Furria.Tests.Common;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.LiveDirection.LiveDirectionSeeds;
using static Furria.Api.Tests.LiveDirection.LiveDirectionSteps;
using static Furria.Api.Tests.RunningOrders.RunningOrderSeeds;

namespace Furria.Api.Tests.LiveDirection;

[SeedsAliases]
public sealed class PostLiveEveningMonitorTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public PostLiveEveningMonitorTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_PairTheScreen_When_TheRegieEntersItsCodeInAnyCase()
    {
        var ct = TestContext.Current.CancellationToken;
        var (regie, evening) = await LiveGalaAsync(ct);
        var pairing = await MonitorPairingAsync(_fixture.CreateClient());

        var (response, result) = await PairAsync(
            regie,
            evening,
            $" {pairing.Code[..3].ToLowerInvariant()}-{pairing.Code[3..]} "
        );

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var monitor = Assert.Single(result.Monitors);
        Assert.Equal(_fixture.TimeProvider.GetUtcNow(), monitor.PairedAt);
    }

    [Fact]
    public async Task Should_RefuseTheCode_When_NoScreenShowsIt()
    {
        var ct = TestContext.Current.CancellationToken;
        var (regie, evening) = await LiveGalaAsync(ct);
        await MonitorPairingAsync(_fixture.CreateClient());

        var (response, _) = await PairAsync(regie, evening, "ZZZZZZ");

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
    }

    [Fact]
    public async Task Should_RefuseTheCode_When_ItHasExpired()
    {
        var ct = TestContext.Current.CancellationToken;
        var (regie, evening) = await LiveGalaAsync(ct);
        var pairing = await MonitorPairingAsync(_fixture.CreateClient());
        HttpStatusCode? status = null;

        await _fixture.AtLaterTimeAsync(
            TimeSpan.FromMinutes(10),
            async () => status = (await PairAsync(regie, evening, pairing.Code)).Response.StatusCode
        );

        Assert.Equal(HttpStatusCode.UnprocessableEntity, status);
    }

    [Fact]
    public async Task Should_RefuseTheCode_When_ItHasAlreadyPairedAScreen()
    {
        var ct = TestContext.Current.CancellationToken;
        var (regie, evening) = await LiveGalaAsync(ct);
        var pairing = await MonitorPairingAsync(_fixture.CreateClient());
        await PairedAsync(regie, evening, pairing.Code);

        var (response, _) = await PairAsync(regie, evening, pairing.Code);

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
    }

    [Fact]
    public async Task Should_Answer404_When_TheEveningHasEnded()
    {
        var ct = TestContext.Current.CancellationToken;
        var (regie, evening) = await LiveGalaAsync(ct);
        var (_, ended) = await EndAsync(regie, evening);
        var pairing = await MonitorPairingAsync(_fixture.CreateClient());

        var (response, _) = await PairAsync(regie, ended.Evening!, pairing.Code);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    private async Task<(HttpClient Regie, LiveEveningDto Evening)> LiveGalaAsync(
        CancellationToken ct
    )
    {
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        await PlacedActsAsync(planner, gala, "Einmarsch", "Finale");

        return (regie, await StartedAsync(regie, gala));
    }
}
