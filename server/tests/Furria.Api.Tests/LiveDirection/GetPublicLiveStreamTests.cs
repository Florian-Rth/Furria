using Furria.Core.LiveDirection;
using Furria.Tests.Common;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.LiveDirection.LiveDirectionSeeds;
using static Furria.Api.Tests.LiveDirection.LiveDirectionSteps;
using static Furria.Api.Tests.RunningOrders.RunningOrderSeeds;

namespace Furria.Api.Tests.LiveDirection;

[SeedsAliases]
public sealed class GetPublicLiveStreamTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public GetPublicLiveStreamTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_StreamTheEveningAgain_When_TheRegiePressesWeiter()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        await PlacedActsAsync(planner, gala, "Einmarsch", "Finale");
        var evening = await StartedAsync(regie, gala);
        await using var stream = await LiveStreamReader.OpenAsync(_fixture, ct);
        var started = await stream.NextEveningAsync(ct);
        await _fixture.ChangeListenerListeningAsync(ct);

        await AdvancedAsync(regie, evening);

        var advanced = await stream.NextEveningAsync(ct);
        Assert.Equal(gala, started!.EventId);
        Assert.Equal([LiveLineState.Next, LiveLineState.Coming], StatesOf(started));
        Assert.Equal([LiveLineState.OnStage, LiveLineState.Next], StatesOf(advanced!));
    }

    [Fact]
    public async Task Should_StreamTheProbelaufMarkedAsTrial_When_OnlyAProbelaufRuns()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        await PlacedActsAsync(planner, gala, "Einmarsch", "Finale");
        var trial = await StartedAsync(regie, gala, trial: true);
        await AdvancedAsync(regie, trial);
        await using var stream = await LiveStreamReader.OpenAsync(_fixture, ct);

        var evening = await stream.NextEveningAsync(ct);

        Assert.Equal(gala, evening!.EventId);
        Assert.True(evening.Trial);
        Assert.Equal([LiveLineState.OnStage, LiveLineState.Next], StatesOf(evening));
    }

    [Fact]
    public async Task Should_StreamTheRealEvening_When_AProbelaufRunsAlongside()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithToday(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        var tonight = ctx.Club.Events.IdOf(Tonight);
        await PlacedActsAsync(planner, gala, "Einmarsch");
        await PlacedActsAsync(planner, tonight, "Heimatlied");
        await StartedAsync(regie, gala, trial: true);
        await StartedAsync(regie, tonight);
        await using var stream = await LiveStreamReader.OpenAsync(_fixture, ct);

        var evening = await stream.NextEveningAsync(ct);

        Assert.Equal(tonight, evening!.EventId);
        Assert.False(evening.Trial);
    }

    [Fact]
    public async Task Should_StreamNoEvening_When_TheWebsiteNeverShowsTodaysEvening()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithToday(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        await PlacedActsAsync(planner, ctx.Club.Events.IdOf(HiddenTonight), "Vereinslied");
        await using var stream = await LiveStreamReader.OpenAsync(_fixture, ct);

        Assert.Null(await stream.NextEveningAsync(ct));
    }

    [Fact]
    public async Task Should_StreamTodaysEveningWithNothingOnStage_When_ItHasNotStarted()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithToday(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var tonight = ctx.Club.Events.IdOf(Tonight);
        await PlacedActsAsync(planner, tonight, "Heimatlied", "Schunkelrunde");
        await using var stream = await LiveStreamReader.OpenAsync(_fixture, ct);

        var evening = await stream.NextEveningAsync(ct);

        Assert.Equal(tonight, evening!.EventId);
        Assert.Null(evening.Phase);
        Assert.Equal([LiveLineState.Coming, LiveLineState.Coming], StatesOf(evening));
    }

    [Fact]
    public async Task Should_StreamEverythingDone_When_TodaysEveningHasRunToTheEnd()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithToday(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var tonight = ctx.Club.Events.IdOf(Tonight);
        await PlacedActsAsync(planner, tonight, "Heimatlied");
        var evening = await StartedAsync(regie, tonight);
        await AdvancedAsync(regie, await AdvancedAsync(regie, evening));
        await using var stream = await LiveStreamReader.OpenAsync(_fixture, ct);

        var finished = await stream.NextEveningAsync(ct);

        Assert.Equal(LiveEveningPhase.Finished, finished!.Phase);
        Assert.Equal([LiveLineState.Done], StatesOf(finished));
    }

    [Fact]
    public async Task Should_StreamTheCodeThenTheProbelauf_When_AMonitorIsPairedToIt()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var hidden = ctx.Club.Events.IdOf(Hidden);
        await PlacedActsAsync(planner, hidden, "Einmarsch", "Finale");
        var trial = await StartedAsync(regie, hidden, trial: true);
        var pairing = await MonitorPairingAsync(_fixture.CreateClient());
        await using var stream = await LiveStreamReader.OpenAsync(_fixture, ct, pairing.Key);
        var shown = await stream.NextPairingAsync(ct);
        await _fixture.ChangeListenerListeningAsync(ct);

        await PairedAsync(regie, trial, pairing.Code);

        var evening = await stream.NextEveningAsync(ct);
        Assert.Equal(pairing.Code, shown.Code);
        Assert.Equal(hidden, evening!.EventId);
        Assert.Equal(LiveEveningPhase.BeforeFirst, evening.Phase);
    }

    [Fact]
    public async Task Should_StreamTheMonitorsOwnEvening_When_AnotherEveningIsLive()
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
        var trial = await StartedAsync(regie, kinderball, trial: true);
        var pairing = await MonitorPairingAsync(_fixture.CreateClient());
        await PairedAsync(regie, trial, pairing.Code);

        await using var monitor = await LiveStreamReader.OpenAsync(_fixture, ct, pairing.Key);
        await using var guest = await LiveStreamReader.OpenAsync(_fixture, ct);

        Assert.Equal(kinderball, (await monitor.NextEveningAsync(ct))!.EventId);
        Assert.Equal(gala, (await guest.NextEveningAsync(ct))!.EventId);
    }

    [Fact]
    public async Task Should_EndTheMonitorsStreamUnpaired_When_TheEveningEnds()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        await PlacedActsAsync(planner, gala, "Einmarsch");
        var evening = await StartedAsync(regie, gala);
        var pairing = await MonitorPairingAsync(_fixture.CreateClient());
        await PairedAsync(regie, evening, pairing.Code);
        await using var stream = await LiveStreamReader.OpenAsync(_fixture, ct, pairing.Key);
        await stream.NextEveningAsync(ct);
        await _fixture.ChangeListenerListeningAsync(ct);

        var (_, ended) = await EndAsync(regie, evening);

        await stream.EndsUnpairedAsync(ct);
        Assert.Empty(ended.Monitors);
    }

    [Fact]
    public async Task Should_EndTheMonitorsStreamUnpaired_When_ZurueckTakesTheProbelaufBack()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        await PlacedActsAsync(planner, gala, "Einmarsch");
        var trial = await StartedAsync(regie, gala, trial: true);
        var pairing = await MonitorPairingAsync(_fixture.CreateClient());
        await PairedAsync(regie, trial, pairing.Code);
        await using var stream = await LiveStreamReader.OpenAsync(_fixture, ct, pairing.Key);
        await stream.NextEveningAsync(ct);
        await _fixture.ChangeListenerListeningAsync(ct);

        await BackAsync(regie, trial);

        await stream.EndsUnpairedAsync(ct);
    }

    [Fact]
    public async Task Should_EndTheStreamUnpaired_When_TheMonitorKeyIsUnknown()
    {
        var ct = TestContext.Current.CancellationToken;
        await _fixture.BuildAsync(ct);

        await using var stream = await LiveStreamReader.OpenAsync(_fixture, ct, "not-a-key");

        await stream.EndsUnpairedAsync(ct);
    }

    [Fact]
    public async Task Should_EndTheStreamUnpaired_When_TheCodeHasExpired()
    {
        var ct = TestContext.Current.CancellationToken;
        await _fixture.BuildAsync(ct);
        var pairing = await MonitorPairingAsync(_fixture.CreateClient());

        await _fixture.AtLaterTimeAsync(
            TimeSpan.FromMinutes(10),
            async () =>
            {
                await using var stream = await LiveStreamReader.OpenAsync(
                    _fixture,
                    ct,
                    pairing.Key
                );
                await stream.EndsUnpairedAsync(ct);
            }
        );
    }

    private static IReadOnlyList<LiveLineState> StatesOf(StreamedEvening evening) =>
        [.. evening.Lines.Select(line => line.State)];
}
