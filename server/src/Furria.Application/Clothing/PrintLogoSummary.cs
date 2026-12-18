using Furria.Application.Media;
using Furria.Core.Clothing;

namespace Furria.Application.Clothing;

public sealed record PrintLogoSummary
{
    public required int PrintLogoId { get; init; }

    public required string Name { get; init; }

    public required PrintLogoKind Kind { get; init; }

    public required string? SvgMarkup { get; init; }

    public required PictureDetails? Image { get; init; }

    public required ClothingGroupSummary? OwnerGroup { get; init; }

    public required bool IsMine { get; init; }

    public required bool IsPending { get; init; }
}
