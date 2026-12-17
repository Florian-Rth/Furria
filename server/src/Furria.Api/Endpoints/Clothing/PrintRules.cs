using System.Diagnostics.Contracts;
using FluentValidation;
using Furria.Application.Clothing;
using Furria.Core.Clothing;
using Furria.Core.Groups;

namespace Furria.Api.Endpoints.Clothing;

internal static class PrintRules
{
    private const double FractionTolerance = 1e-6;
    private const string ColourHexMessage = "Die Farbe ist ein Hex-Wert wie #1A2B3C.";
    private const string SortOrderMessage = "Die Reihenfolge liegt zwischen 0 und 10.000.";
    private const string PlacementTwiceMessage = "Jede Stelle kommt höchstens einmal vor.";
    private const string PlacementSideMessage = "Diese Stelle liegt nicht auf dieser Seite.";
    private const string RectangleMessage =
        "Das Rechteck liegt ganz auf dem Bild: Anteile zwischen 0 und 1, Breite und Höhe über 0.";
    private const string FoilIdMessage = "Jede Stelle nennt ihre Folie.";
    private const string ArtworkMessage = "Ein SVG-Logo bringt sein SVG mit, ein Bild-Logo keines.";

    private static readonly string FoilNameMessage =
        $"Der Name hat 1 bis {PlotFoil.NameLength} Zeichen.";
    private static readonly string TemplateNameMessage =
        $"Der Name hat 1 bis {PrintTemplate.NameLength} Zeichen.";
    private static readonly string SlotCountMessage =
        $"Eine Vorlage hat 1 bis {PrintTemplate.MaxSlots} Stellen.";
    private static readonly string AreaNameMessage =
        $"Der Name hat 1 bis {PrintArea.NameLength} Zeichen.";
    private static readonly string AreaSizeMessage =
        $"Die Höchstmaße liegen zwischen {PrintArea.SmallestSideMm} und {PrintArea.LargestSideMm} mm.";
    private static readonly string LogoNameMessage =
        $"Der Name hat 1 bis {PrintLogo.NameLength} Zeichen.";
    private static readonly string LetteringMessage =
        $"Ein Feld für Mitglieder ist ein Logo, ein Text (1–{PrintTemplateSlot.MaxTextChars} Zeichen) oder eine Nummer (1–{PrintTemplateSlot.MaxNumberChars}). Ein fester Text hat 1 bis {PrintTemplateSlot.MaxFixedTextChars} Zeichen, ein festes Logo nennt sein Logo. Jeder Text hat eine Schrift.";
    private const string BoxMessage = "Jede Stelle liegt ganz in ihrer Druckfläche.";

    private static readonly int PlacementCount = Enum.GetValues<PrintPlacement>().Length;

    internal static void FoilSettings<T>(
        this AbstractValidator<T> validator,
        Func<T, PlotFoilFields> fieldsOf
    )
    {
        validator
            .RuleFor(request => fieldsOf(request).Name)
            .Must(name => FitsLength(name, PlotFoil.NameLength))
            .WithMessage(FoilNameMessage)
            .OverridePropertyName("name");
        validator
            .RuleFor(request => fieldsOf(request).ColourHex)
            .Must(hex => GroupTone.TryParse(hex, out _))
            .WithMessage(ColourHexMessage)
            .OverridePropertyName("colourHex");
        validator
            .RuleFor(request => fieldsOf(request).Material)
            .IsInEnum()
            .OverridePropertyName("material");
        validator
            .RuleFor(request => fieldsOf(request).SortOrder)
            .InclusiveBetween(0, PlotFoil.MaxSortOrder)
            .WithMessage(SortOrderMessage)
            .OverridePropertyName("sortOrder");
    }

    internal static void TemplateSettings<T>(
        this AbstractValidator<T> validator,
        Func<T, PrintTemplateFields> fieldsOf
    )
    {
        validator
            .RuleFor(request => fieldsOf(request).Name)
            .Must(name => FitsLength(name, PrintTemplate.NameLength))
            .WithMessage(TemplateNameMessage)
            .OverridePropertyName("name");
        validator
            .RuleFor(request => fieldsOf(request).SortOrder)
            .InclusiveBetween(0, PrintTemplate.MaxSortOrder)
            .WithMessage(SortOrderMessage)
            .OverridePropertyName("sortOrder");
        validator
            .RuleFor(request => fieldsOf(request).Slots)
            .Must(slots => slots.Count is > 0 and <= PrintTemplate.MaxSlots)
            .WithMessage(SlotCountMessage)
            .OverridePropertyName("slots");
        validator
            .RuleForEach(request => fieldsOf(request).Slots)
            .ChildRules(slot =>
            {
                slot.RuleFor(fields => fields.Placement).IsInEnum();
                slot.RuleFor(fields => fields.Element).IsInEnum();
                slot.RuleFor(fields => fields.Fill).IsInEnum();
                slot.RuleFor(fields => fields.FontKey).IsInEnum();
                slot.RuleFor(fields => fields.PlotFoilId).GreaterThan(0).WithMessage(FoilIdMessage);
                slot.RuleFor(fields => fields)
                    .Must(HasFittingLettering)
                    .WithMessage(LetteringMessage)
                    .Must(LiesInItsArea)
                    .WithMessage(BoxMessage);
            })
            .OverridePropertyName("slots");
    }

    internal static void Areas<T>(
        this AbstractValidator<T> validator,
        Func<T, IReadOnlyList<PrintAreaSettings>> areasOf
    )
    {
        validator
            .RuleFor(request => areasOf(request))
            .Must(areas => areas.Count <= PlacementCount)
            .WithMessage(PlacementTwiceMessage)
            .Must(areas => IsDistinct([.. areas.Select(area => area.Placement)]))
            .WithMessage(PlacementTwiceMessage)
            .OverridePropertyName("areas");
        validator
            .RuleForEach(request => areasOf(request))
            .ChildRules(area =>
            {
                area.RuleFor(fields => fields.Name)
                    .Must(name => FitsLength(name, PrintArea.NameLength))
                    .WithMessage(AreaNameMessage);
                area.RuleFor(fields => fields.Side).IsInEnum();
                area.RuleFor(fields => fields.Placement).IsInEnum();
                area.RuleFor(fields => fields)
                    .Must(fields => PrintPlacements.FitsSide(fields.Placement, fields.Side))
                    .WithMessage(PlacementSideMessage)
                    .Must(LiesOnThePicture)
                    .WithMessage(RectangleMessage)
                    .Must(HasFittingMaxSize)
                    .WithMessage(AreaSizeMessage);
            })
            .OverridePropertyName("areas");
    }

    internal static void LogoSettings<T>(
        this AbstractValidator<T> validator,
        Func<T, PrintLogoFields> fieldsOf
    )
    {
        validator
            .RuleFor(request => fieldsOf(request).Name)
            .Must(name => FitsLength(name, PrintLogo.NameLength))
            .WithMessage(LogoNameMessage)
            .OverridePropertyName("name");
        validator
            .RuleFor(request => fieldsOf(request).Kind)
            .IsInEnum()
            .OverridePropertyName("kind");
        validator
            .RuleFor(request => fieldsOf(request))
            .Must(fields =>
                fields.Kind == PrintLogoKind.Vector
                    ? !string.IsNullOrWhiteSpace(fields.SvgMarkup)
                    : fields.SvgMarkup is null
            )
            .WithMessage(ArtworkMessage)
            .OverridePropertyName("svgMarkup");
    }

    [Pure]
    internal static PlotFoilSettings ToSettings(PlotFoilFields fields) =>
        new()
        {
            Name = fields.Name.Trim(),
            ColourHex = fields.ColourHex.ToUpperInvariant(),
            Material = fields.Material,
            IsInStock = fields.IsInStock,
            SortOrder = fields.SortOrder,
        };

    [Pure]
    internal static PrintTemplateSettings ToSettings(PrintTemplateFields fields) =>
        new()
        {
            Name = fields.Name.Trim(),
            SortOrder = fields.SortOrder,
            IsActive = fields.IsActive,
            Slots =
            [
                .. fields.Slots.Select(slot => new PrintTemplateSlotSettings
                {
                    Placement = slot.Placement,
                    Element = slot.Element,
                    Fill = slot.Fill,
                    FixedText = slot.FixedText?.Trim(),
                    FixedLogoId = slot.FixedLogoId,
                    MaxChars = slot.MaxChars,
                    FontKey = slot.FontKey,
                    BoxLeft = slot.BoxLeft,
                    BoxTop = slot.BoxTop,
                    BoxWidth = slot.BoxWidth,
                    BoxHeight = slot.BoxHeight,
                    PlotFoilId = slot.PlotFoilId,
                }),
            ],
        };

    [Pure]
    internal static PrintAreaSettings Trimmed(PrintAreaSettings area) =>
        area with
        {
            Name = area.Name.Trim(),
        };

    [Pure]
    private static bool HasFittingLettering(PrintTemplateSlotDataDto slot) =>
        HasFittingFont(slot)
        && slot.Fill switch
        {
            PrintSlotFill.Member => HasNoFixedContent(slot) && HasFittingMaxChars(slot),
            PrintSlotFill.GroupName => HasNoFixedContent(slot)
                && slot.Element == PrintElement.Text
                && slot.MaxChars is null,
            PrintSlotFill.Fixed => slot.MaxChars is null && HasFittingFixedContent(slot),
            _ => false,
        };

    [Pure]
    private static bool HasFittingFont(PrintTemplateSlotDataDto slot) =>
        slot.FontKey is null == (slot.Element == PrintElement.Logo);

    [Pure]
    private static bool HasNoFixedContent(PrintTemplateSlotDataDto slot) =>
        slot.FixedText is null && slot.FixedLogoId is null;

    [Pure]
    private static bool HasFittingMaxChars(PrintTemplateSlotDataDto slot) =>
        slot.Element switch
        {
            PrintElement.Logo => slot.MaxChars is null,
            PrintElement.Text => slot.MaxChars is >= 1 and <= PrintTemplateSlot.MaxTextChars,
            PrintElement.Number => slot.MaxChars is >= 1 and <= PrintTemplateSlot.MaxNumberChars,
            _ => false,
        };

    [Pure]
    private static bool HasFittingFixedContent(PrintTemplateSlotDataDto slot) =>
        slot.Element switch
        {
            PrintElement.Logo => slot.FixedText is null && slot.FixedLogoId is > 0,
            PrintElement.Text => slot.FixedLogoId is null
                && FitsLength(slot.FixedText ?? "", PrintTemplateSlot.MaxFixedTextChars),
            _ => false,
        };

    [Pure]
    private static bool LiesInItsArea(PrintTemplateSlotDataDto slot) =>
        slot.BoxLeft >= 0
        && slot.BoxTop >= 0
        && slot.BoxWidth >= PrintTemplateSlot.SmallestBoxSide - FractionTolerance
        && slot.BoxHeight >= PrintTemplateSlot.SmallestBoxSide - FractionTolerance
        && slot.BoxLeft + slot.BoxWidth <= 1 + FractionTolerance
        && slot.BoxTop + slot.BoxHeight <= 1 + FractionTolerance;

    [Pure]
    private static bool LiesOnThePicture(PrintAreaSettings area) =>
        area.RectLeft >= 0
        && area.RectTop >= 0
        && area.RectWidth > 0
        && area.RectHeight > 0
        && area.RectLeft + area.RectWidth <= 1 + FractionTolerance
        && area.RectTop + area.RectHeight <= 1 + FractionTolerance;

    [Pure]
    private static bool HasFittingMaxSize(PrintAreaSettings area) =>
        IsAreaSide(area.MaxWidthMm) && IsAreaSide(area.MaxHeightMm);

    [Pure]
    private static bool IsAreaSide(int millimetres) =>
        millimetres is >= PrintArea.SmallestSideMm and <= PrintArea.LargestSideMm;

    [Pure]
    private static bool IsDistinct<TValue>(IReadOnlyCollection<TValue> values) =>
        values.Distinct().Count() == values.Count;

    [Pure]
    private static bool FitsLength(string? value, int maxLength) =>
        !string.IsNullOrWhiteSpace(value) && value.Trim().Length <= maxLength;
}

internal sealed record PlotFoilFields(
    string Name,
    string ColourHex,
    PlotFoilMaterial Material,
    bool IsInStock,
    int SortOrder
);

internal sealed record PrintTemplateFields(
    string Name,
    int SortOrder,
    bool IsActive,
    IReadOnlyList<PrintTemplateSlotDataDto> Slots
);

internal sealed record PrintLogoFields(string Name, PrintLogoKind Kind, string? SvgMarkup);

public sealed record PrintTemplateSlotDataDto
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
}
