using Furria.Core.Media;

namespace Furria.Application.Studio;

public sealed record StudioSongDetails
{
    public required int SongId { get; init; }

    public required int MediaItemId { get; init; }

    public required int Position { get; init; }

    public required double StartSeconds { get; init; }

    public required double EndSeconds { get; init; }

    public required double? FirstBeatSeconds { get; init; }

    public required double? TempoBpm { get; init; }

    public required double? AnalysedFirstBeatSeconds { get; init; }

    public required double? AnalysedTempoBpm { get; init; }

    public required MediaItemState State { get; init; }

    public required double? DurationSeconds { get; init; }

    public required string FileName { get; init; }

    public required string? Name { get; init; }

    public required StudioAudioUrls Urls { get; init; }
}
