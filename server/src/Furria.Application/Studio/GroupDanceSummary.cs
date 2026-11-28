namespace Furria.Application.Studio;

public sealed record GroupDanceSummary
{
    public required int ActId { get; init; }

    public required string Name { get; init; }

    public required int SessionYear { get; init; }

    public required bool IsArchived { get; init; }

    public required int? ViewerSpot { get; init; }

    public required int StepCount { get; init; }

    public required int VideoCount { get; init; }
}
