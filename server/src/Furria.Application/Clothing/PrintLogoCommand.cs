using Furria.Core.Clothing;

namespace Furria.Application.Clothing;

public sealed record PrintLogoCommand
{
    public required int? OwnerGroupId { get; init; }

    public required int? OwnerPersonId { get; init; }

    public required string Name { get; init; }

    public required PrintLogoKind Kind { get; init; }

    public required string? SvgMarkup { get; init; }

    public required int? CreatedByPersonId { get; init; }
}
