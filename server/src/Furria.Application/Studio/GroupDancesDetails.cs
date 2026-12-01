namespace Furria.Application.Studio;

public sealed record GroupDancesDetails
{
    public required int RelevantSessionYear { get; init; }

    public required IReadOnlyList<GroupDanceSummary> Current { get; init; }

    public required IReadOnlyList<GroupDanceSummary> Earlier { get; init; }
}
