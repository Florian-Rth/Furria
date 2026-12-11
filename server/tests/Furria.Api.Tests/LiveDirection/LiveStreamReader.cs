using System.Text.Json;
using System.Text.Json.Serialization;
using Furria.Api.Endpoints.LiveDirection;
using Furria.Core.LiveDirection;
using Furria.Infrastructure.LiveDirection;
using Furria.Tests.Common;
using Furria.Tests.Common.Fixtures;
using Microsoft.Extensions.DependencyInjection;

namespace Furria.Api.Tests.LiveDirection;

internal sealed record StreamedEvening(
    int EventId,
    bool Trial,
    LiveEveningPhase? Phase,
    IReadOnlyList<StreamedLine> Lines
);

internal sealed record StreamedLine(int ActId, string Name, LiveLineState State);

internal sealed record StreamedPairing(string Code, DateTimeOffset ExpiresAt);

internal sealed class LiveStreamReader : IAsyncDisposable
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
        CancellationToken ct,
        string? monitorKey = null
    )
    {
        using var request = new HttpRequestMessage(HttpMethod.Get, StreamRoute);
        if (monitorKey is not null)
            request.Headers.Add(GetPublicLiveStream.MonitorKeyHeader, monitorKey);
        var response = await fixture
            .CreateClient()
            .SendAsync(request, HttpCompletionOption.ResponseHeadersRead, ct);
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

    public async Task<StreamedPairing> NextPairingAsync(CancellationToken ct)
    {
        using var line = await NextOfKindAsync("pairing", ct);

        return line.RootElement.GetProperty("pairing").Deserialize<StreamedPairing>(LineJson)!;
    }

    public async Task EndsUnpairedAsync(CancellationToken ct)
    {
        (await NextOfKindAsync("unpaired", ct)).Dispose();
        using var patience = CancellationTokenSource.CreateLinkedTokenSource(ct);
        patience.CancelAfter(Patience);
        if (await _lines.ReadLineAsync(patience.Token) is { } text)
            throw new InvalidOperationException($"The live stream went on after unpaired: {text}");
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
        options.Converters.Add(new JsonStringEnumConverter(JsonNamingPolicy.CamelCase));
        return options;
    }
}
