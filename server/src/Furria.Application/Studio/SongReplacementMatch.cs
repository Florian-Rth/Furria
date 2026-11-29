namespace Furria.Application.Studio;

public sealed record SongReplacementMatch
{
    public static readonly SongReplacementMatch NewFileDeveloping = new()
    {
        Developing = true,
        Songs = [],
    };

    public required bool Developing { get; init; }

    public required IReadOnlyList<FoundSongSummary> Songs { get; init; }
}
