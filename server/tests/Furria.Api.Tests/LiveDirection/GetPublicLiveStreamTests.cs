using System.Text.Json;
using Furria.Core.LiveDirection;
using Furria.Infrastructure.LiveDirection;
using Furria.Tests.Common;
using Furria.Tests.Common.Fixtures;
using Microsoft.Extensions.DependencyInjection;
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
    public async Task Should_StreamNoEvening_When_OnlyAProbelaufRuns()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        await PlacedActsAsync(planner, gala, "Einmarsch");
        await StartedAsync(regie, gala, trial: true);
        await using var stream = await LiveStreamReader.OpenAsync(_fixture, ct);

        Assert.Null(await stream.NextEveningAsync(ct));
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

    private static IReadOnlyList<LiveLineState> StatesOf(StreamedEvening evening) =>
        [.. evening.Lines.Select(line => line.State)];

    private sealed record StreamedEvening(
        int EventId,
        LiveEveningPhase? Phase,
        IReadOnlyList<StreamedLine> Lines
    );

    private sealed record StreamedLine(int ActId, string Name, LiveLineState State);

    private sealed class LiveStreamReader : IAsyncDisposable
    {
        private const string StreamRoute = "api/public/live/stream";

        private static readonly TimeSpan Patience = TimeSpan.FromSeconds(15);
        private static readonly JsonSerializerOptions LineJson = LineJsonOptions();

        private readonly HttpResponseMessage _response;
        private readonly StreamReader _lines;
        private readonly LiveStage _stage;

        private LiveStreamReader(HttpResponseMessage response, StreamReader lines, LiveStage stage)
        {
            _response = response;
            _lines = lines;
            _stage = stage;
        }

        public static async Task<LiveStreamReader> OpenAsync(
            ApiTestFixture fixture,
            CancellationToken ct
        )
        {
            var response = await fixture
                .CreateClient()
                .GetAsync(StreamRoute, HttpCompletionOption.ResponseHeadersRead, ct);
            response.EnsureSuccessStatusCode();
            var reader = new LiveStreamReader(
                response,
                new StreamReader(await response.Content.ReadAsStreamAsync(ct)),
                fixture.Services.GetRequiredService<LiveStage>()
            );
            await reader.NextOfKindAsync("ready", ct);
            return reader;
        }

        public async Task<StreamedEvening?> NextEveningAsync(CancellationToken ct)
        {
            using var line = await NextOfKindAsync("evening", ct);
            var evening = line.RootElement.GetProperty("evening");

            return evening.ValueKind == JsonValueKind.Null
                ? null
                : evening.Deserialize<StreamedEvening>(LineJson);
        }

        public async ValueTask DisposeAsync()
        {
            _lines.Dispose();
            _response.Dispose();
            await Polling.UntilAsync(
                _ => Task.FromResult(_stage.HasListeners ? null : (object?)true),
                Patience,
                "The live stream still listens after its reader left",
                CancellationToken.None
            );
        }

        private async Task<JsonDocument> NextOfKindAsync(string kind, CancellationToken ct)
        {
            using var patience = CancellationTokenSource.CreateLinkedTokenSource(ct);
            patience.CancelAfter(Patience);
            try
            {
                while (await _lines.ReadLineAsync(patience.Token) is { } text)
                {
                    var line = JsonDocument.Parse(text);
                    if (line.RootElement.GetProperty("kind").GetString() == kind)
                        return line;
                    line.Dispose();
                }
            }
            catch (OperationCanceledException) when (!ct.IsCancellationRequested)
            {
                throw new TimeoutException($"The live stream sent no {kind} line in {Patience}");
            }

            throw new InvalidOperationException($"The live stream ended before a {kind} line");
        }

        private static JsonSerializerOptions LineJsonOptions()
        {
            var options = new JsonSerializerOptions(JsonSerializerDefaults.Web);
            options.Converters.Add(
                new System.Text.Json.Serialization.JsonStringEnumConverter(
                    JsonNamingPolicy.CamelCase
                )
            );
            return options;
        }
    }
}
