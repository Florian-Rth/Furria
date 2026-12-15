namespace Furria.Core.Clothing;

public sealed class PrintTemplateSlot
{
    public const int MaxTextChars = 30;
    public const int MaxNumberChars = 3;
    public const int MinTextHeightMm = 10;
    public const int MaxTextHeightMm = 300;
    public const double TextHeightToleranceMm = 0.5;

    public int Id { get; set; }

    public int PrintTemplateId { get; set; }

    public int SortOrder { get; set; }

    public PrintPlacement Placement { get; set; }

    public PrintElement Element { get; set; }

    public int? MaxChars { get; set; }

    public PlotFont? FontKey { get; set; }

    public int? TextHeightMm { get; set; }

    public int PlotFoilId { get; set; }

    public PrintTemplate? Template { get; set; }

    public PlotFoil? Foil { get; set; }
}
