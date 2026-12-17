namespace Furria.Core.Clothing;

public sealed class PrintTemplateSlot
{
    public const int MaxTextChars = 30;
    public const int MaxNumberChars = 3;
    public const int MaxFixedTextChars = 60;
    public const double SmallestBoxSide = 0.03;

    public int Id { get; set; }

    public int PrintTemplateId { get; set; }

    public int SortOrder { get; set; }

    public PrintPlacement Placement { get; set; }

    public PrintElement Element { get; set; }

    public PrintSlotFill Fill { get; set; } = PrintSlotFill.Member;

    public string? FixedText { get; set; }

    public int? FixedLogoId { get; set; }

    public int? MaxChars { get; set; }

    public PlotFont? FontKey { get; set; }

    public double BoxLeft { get; set; }

    public double BoxTop { get; set; }

    public double BoxWidth { get; set; } = 1;

    public double BoxHeight { get; set; } = 1;

    public int PlotFoilId { get; set; }

    public PrintTemplate? Template { get; set; }

    public PlotFoil? Foil { get; set; }

    public PrintLogo? FixedLogo { get; set; }
}
