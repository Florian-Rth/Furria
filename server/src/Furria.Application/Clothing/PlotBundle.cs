namespace Furria.Application.Clothing;

public sealed record PlotBundle
{
    public required string FileName { get; init; }

    public required IReadOnlyList<PlotBundleEntry> Entries { get; init; }
}

public sealed record PlotBundleEntry(string Name, byte[] Content);
