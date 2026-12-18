using System.Net;
using Furria.Tests.Common;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.LiveDirection.LiveDirectionSeeds;
using static Furria.Api.Tests.LiveDirection.LiveDirectionSteps;
using static Furria.Api.Tests.RunningOrders.RunningOrderSeeds;

namespace Furria.Api.Tests.LiveDirection;

[SeedsAliases]
public sealed class DeleteLiveEveningMonitorByIdTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public DeleteLiveEveningMonitorByIdTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_EndTheScreensStream_When_TheRegieRemovesTheMonitor()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        await PlacedActsAsync(planner, gala, "Einmarsch");
        var evening = await StartedAsync(regie, gala);
        var pairing = await MonitorPairingAsync(_fixture.CreateClient());
        var monitor = await PairedAsync(regie, evening, pairing.Code);
        await using var stream = await LiveStreamReader.OpenAsync(_fixture, ct, pairing.Key);
        await stream.NextEveningAsync(ct);
        await _fixture.ChangeListenerListeningAsync(ct);

        var response = await RemoveMonitorAsync(regie, evening, monitor.MonitorId);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await stream.EndsUnpairedAsync(ct);
    }

    [Fact]
    public async Task Should_KeepTheOtherScreen_When_TheRegieRemovesOneOfTwo()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        await PlacedActsAsync(planner, gala, "Einmarsch");
        var evening = await StartedAsync(regie, gala);
        var first = await MonitorPairingAsync(_fixture.CreateClient());
        var second = await MonitorPairingAsync(_fixture.CreateClient());
        var removed = await PairedAsync(regie, evening, first.Code);
        await PairAsync(regie, evening, second.Code);

        await RemoveMonitorAsync(regie, evening, removed.MonitorId);

        await using var stream = await LiveStreamReader.OpenAsync(_fixture, ct, second.Key);
        Assert.Equal(gala, (await stream.NextEveningAsync(ct))!.EventId);
        await ctx.Expected.LiveMonitors().ToHavePairedTo(evening.LiveEveningId, 1).AssertAsync(ct);
    }

    [Fact]
    public async Task Should_Answer404_When_TheMonitorShowsAnotherEvening()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        var kinderball = ctx.Club.Events.IdOf(Kinderball);
        await PlacedActsAsync(planner, gala, "Einmarsch");
        await PlacedActsAsync(planner, kinderball, "Kindergarde");
        var galaEvening = await StartedAsync(regie, gala);
        var trial = await StartedAsync(regie, kinderball, trial: true);
        var pairing = await MonitorPairingAsync(_fixture.CreateClient());
        var monitor = await PairedAsync(regie, galaEvening, pairing.Code);

        var response = await RemoveMonitorAsync(regie, trial, monitor.MonitorId);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        await ctx
            .Expected.LiveMonitors()
            .ToHavePairedTo(galaEvening.LiveEveningId, 1)
            .AssertAsync(ct);
    }
}
