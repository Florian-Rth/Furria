using System.Diagnostics.Contracts;
using System.Text.Json;
using System.Text.Json.Serialization;
using FastEndpoints;
using Furria.Api.Streaming;
using Furria.Application.Changes;

namespace Furria.Api.Endpoints.Changes;

public sealed class GetChanges : EndpointWithoutRequest<GetChangesResponse>
{
    private static readonly GetChangesResponse ReadyLine = new() { Kind = ChangeLineKind.Ready };
    private static readonly GetChangesResponse PingLine = new() { Kind = ChangeLineKind.Ping };

    private readonly ChangeFeed _changeFeed;

    public GetChanges(ChangeFeed changeFeed)
    {
        _changeFeed = changeFeed;
    }

    public override void Configure()
    {
        Get("changes");
    }

    public override async Task HandleAsync(CancellationToken ct)
    {
        using var subscription = _changeFeed.Subscribe();
        try
        {
            await WriteLineAsync(ReadyLine, ct);
            while (true)
                await WriteLineAsync(
                    await JsonLines.NextOrHeartbeatAsync(
                        async token => ToLine(await subscription.ReadAsync(token)),
                        PingLine,
                        ct
                    ),
                    ct
                );
        }
        catch (Exception) when (ct.IsCancellationRequested) { }
    }

    private Task WriteLineAsync(GetChangesResponse line, CancellationToken ct) =>
        JsonLines.WriteAsync(HttpContext, line, JsonLines.OptionsOmittingNulls, ct);

    [Pure]
    private static GetChangesResponse ToLine(ChangeBatch batch) =>
        new()
        {
            Kind = ChangeLineKind.Changes,
            Changes = new ChangeListDto
            {
                IsEverything = batch.IsEverything,
                Changes = batch.Changes,
            },
        };
}

public sealed record GetChangesResponse
{
    public required ChangeLineKind Kind { get; init; }

    public ChangeListDto? Changes { get; init; }
}

public enum ChangeLineKind
{
    Ready = 1,
    Changes = 2,
    Ping = 3,
}

[JsonConverter(typeof(ChangeListJsonConverter))]
public sealed record ChangeListDto
{
    public required bool IsEverything { get; init; }

    public required IReadOnlyList<DomainChange> Changes { get; init; }
}

public sealed class ChangeListJsonConverter : JsonConverter<ChangeListDto>
{
    private const string Everything = "all";

    public override ChangeListDto Read(
        ref Utf8JsonReader reader,
        Type typeToConvert,
        JsonSerializerOptions options
    ) =>
        reader.TokenType == JsonTokenType.String && reader.GetString() == Everything
            ? new ChangeListDto { IsEverything = true, Changes = [] }
            : new ChangeListDto
            {
                IsEverything = false,
                Changes =
                    JsonSerializer.Deserialize<IReadOnlyList<DomainChange>>(ref reader, options)
                    ?? [],
            };

    public override void Write(
        Utf8JsonWriter writer,
        ChangeListDto value,
        JsonSerializerOptions options
    )
    {
        if (value.IsEverything)
            writer.WriteStringValue(Everything);
        else
            JsonSerializer.Serialize(writer, value.Changes, options);
    }
}
