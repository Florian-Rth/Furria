namespace Furria.Infrastructure.Studio;

public sealed record StudioPractiser
{
    public required int? PersonId { get; init; }

    public required bool SeesStudio { get; init; }
}
