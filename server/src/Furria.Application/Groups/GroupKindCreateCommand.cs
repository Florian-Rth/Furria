using Furria.Core.Groups;

namespace Furria.Application.Groups;

public sealed record GroupKindCreateCommand
{
    public required string Name { get; init; }

    public required IReadOnlyList<GroupTool> Tools { get; init; }
}
