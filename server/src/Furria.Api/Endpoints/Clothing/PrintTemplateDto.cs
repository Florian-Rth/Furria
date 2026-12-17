using System.Diagnostics.Contracts;
using Furria.Application.Clothing;
using Furria.Core.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed record PrintTemplateDto
{
    public required int PrintTemplateId { get; init; }

    public required string Name { get; init; }

    public required int SortOrder { get; init; }

    public required bool IsActive { get; init; }

    public required IReadOnlyList<PrintTemplateSlotDto> Slots { get; init; }

    [Pure]
    internal static PrintTemplateDto From(PrintTemplateSummary template) =>
        new()
        {
            PrintTemplateId = template.PrintTemplateId,
            Name = template.Name,
            SortOrder = template.SortOrder,
            IsActive = template.IsActive,
            Slots = [.. template.Slots.Select(PrintTemplateSlotDto.From)],
        };
}

public sealed record PrintTemplateSlotDto
{
    public required PrintPlacement Placement { get; init; }

    public required PrintElement Element { get; init; }

    public required PrintSlotFill Fill { get; init; }

    public required string? FixedText { get; init; }

    public required int? FixedLogoId { get; init; }

    public required int? MaxChars { get; init; }

    public required PlotFont? FontKey { get; init; }

    public required double BoxLeft { get; init; }

    public required double BoxTop { get; init; }

    public required double BoxWidth { get; init; }

    public required double BoxHeight { get; init; }

    public required int PlotFoilId { get; init; }

    [Pure]
    internal static PrintTemplateSlotDto From(PrintTemplateSlotSummary slot) =>
        new()
        {
            Placement = slot.Placement,
            Element = slot.Element,
            Fill = slot.Fill,
            FixedText = slot.FixedText,
            FixedLogoId = slot.FixedLogoId,
            MaxChars = slot.MaxChars,
            FontKey = slot.FontKey,
            BoxLeft = slot.BoxLeft,
            BoxTop = slot.BoxTop,
            BoxWidth = slot.BoxWidth,
            BoxHeight = slot.BoxHeight,
            PlotFoilId = slot.PlotFoilId,
        };
}
