namespace Furria.Application.Studio;

public sealed record ActSongNameCommand
{
    public required int ActId { get; init; }

    public required int SongId { get; init; }

    public required string? Name { get; init; }
}
