using System.Diagnostics.Contracts;

namespace Furria.Core.Studio;

public sealed record ActMusicState(
    IReadOnlyList<SongSnapshot> Songs,
    IReadOnlyList<StepBorders> Steps,
    IReadOnlyList<PlacedVideo> Videos,
    int? ChoreographyVersion
)
{
    [Pure]
    public string Fingerprint() => StateFingerprint.Of(Lines());

    [Pure]
    private IEnumerable<string> Lines() =>
        [
            .. Songs.OrderBy(song => song.SongId).Select(LineOf),
            .. Steps.OrderBy(step => step.StepId).Select(StateFingerprint.LineOf),
            .. Videos.OrderBy(video => video.VideoId).Select(LineOf),
            FormattableString.Invariant($"choreography {ChoreographyVersion}"),
        ];

    [Pure]
    private static string LineOf(SongSnapshot song) =>
        FormattableString.Invariant(
            $"song {song.SongId} {song.MediaItemId} {song.Position} {song.StartSeconds:R} {song.EndSeconds:R} {song.FirstBeatSeconds:R} {song.TempoBpm:R}"
        );

    [Pure]
    private static string LineOf(PlacedVideo video) =>
        FormattableString.Invariant(
            $"video {video.VideoId} {video.Start.Music.SourceMediaItemId} {video.Start.Music.Seconds:R} {video.Start.VideoSeconds:R}"
        );
}
