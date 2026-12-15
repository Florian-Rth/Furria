using System.Diagnostics.Contracts;
using Furria.Application.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed record ClothingGroupDto
{
    public required int GroupId { get; init; }

    public required string Name { get; init; }

    [Pure]
    internal static ClothingGroupDto From(ClothingGroupSummary group) =>
        new() { GroupId = group.GroupId, Name = group.Name };
}
