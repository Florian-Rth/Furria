using System.Text.Json;
using System.Text.Json.Serialization;
using Furria.Api.Serialization;
using Microsoft.AspNetCore.Http.Features;

namespace Furria.Api.Streaming;

internal static class JsonLines
{
    private const string ContentType = "application/x-ndjson";

    private static readonly byte[] LineBreak = "\n"u8.ToArray();

    public static readonly TimeSpan HeartbeatInterval = TimeSpan.FromSeconds(20);

    public static readonly JsonSerializerOptions Options = OptionsOf(JsonIgnoreCondition.Never);

    public static readonly JsonSerializerOptions OptionsOmittingNulls = OptionsOf(
        JsonIgnoreCondition.WhenWritingNull
    );

    public static async Task WriteAsync<TLine>(
        HttpContext http,
        TLine line,
        JsonSerializerOptions options,
        CancellationToken ct
    )
    {
        if (!http.Response.HasStarted)
            await StartAsync(http, ct);

        var body = http.Response.Body;
        await JsonSerializer.SerializeAsync(body, line, options, ct);
        await body.WriteAsync(LineBreak, ct);
        await body.FlushAsync(ct);
    }

    public static async Task<TLine> NextOrHeartbeatAsync<TLine>(
        Func<CancellationToken, ValueTask<TLine>> next,
        TLine heartbeat,
        CancellationToken ct
    )
    {
        using var heartbeatDue = CancellationTokenSource.CreateLinkedTokenSource(ct);
        heartbeatDue.CancelAfter(HeartbeatInterval);
        try
        {
            return await next(heartbeatDue.Token);
        }
        catch (OperationCanceledException) when (!ct.IsCancellationRequested)
        {
            return heartbeat;
        }
    }

    private static async Task StartAsync(HttpContext http, CancellationToken ct)
    {
        var response = http.Response;
        response.StatusCode = StatusCodes.Status200OK;
        response.ContentType = ContentType;
        response.Headers.CacheControl = "no-store";
        response.Headers["X-Accel-Buffering"] = "no";
        http.Features.Get<IHttpResponseBodyFeature>()?.DisableBuffering();
        await response.StartAsync(ct);
    }

    private static JsonSerializerOptions OptionsOf(JsonIgnoreCondition ignoreCondition)
    {
        var options = new JsonSerializerOptions(JsonSerializerDefaults.Web)
        {
            DefaultIgnoreCondition = ignoreCondition,
        };
        options.Converters.Add(new JsonStringEnumConverter(JsonNamingPolicy.CamelCase));
        options.Converters.Add(new UtcDateTimeOffsetConverter());
        options.Converters.Add(new GroupToneJsonConverter());

        return options;
    }
}
