using System.Diagnostics.Contracts;
using Furria.Api.Media;
using Furria.Application.Clothing;
using Furria.Core.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed record PrintLogoDto
{
    public required int PrintLogoId { get; init; }

    public required string Name { get; init; }

    public required PrintLogoKind Kind { get; init; }

    public required string? SvgMarkup { get; init; }

    public required PictureDto? Image { get; init; }

    public required ClothingGroupDto? OwnerGroup { get; init; }

    public required bool IsMine { get; init; }

    public required bool IsPending { get; init; }

    [Pure]
    internal static PrintLogoDto From(PrintLogoSummary logo) =>
        new()
        {
            PrintLogoId = logo.PrintLogoId,
            Name = logo.Name,
            Kind = logo.Kind,
            SvgMarkup = logo.SvgMarkup,
            Image = PictureDto.From(logo.Image),
            OwnerGroup = logo.OwnerGroup is { } group ? ClothingGroupDto.From(group) : null,
            IsMine = logo.IsMine,
            IsPending = logo.IsPending,
        };
}
