namespace Furria.Infrastructure.Studio;

public sealed record StudioEditorship
{
    public required int? PersonId { get; init; }

    public required bool InCast { get; init; }

    public required bool IsCoEditor { get; init; }

    public required bool LeadsGroup { get; init; }

    public required bool EditsEveryDance { get; init; }

    public bool MayGrantCoEditors => LeadsGroup || EditsEveryDance;

    public bool MayEditStudio => MayGrantCoEditors || IsCoEditor;

    public bool SeesStudio => InCast || MayGrantCoEditors;
}
