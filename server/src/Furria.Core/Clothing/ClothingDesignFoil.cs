namespace Furria.Core.Clothing;

public sealed class ClothingDesignFoil
{
    public int ClothingDesignId { get; set; }

    public int PlotFoilId { get; set; }

    public ClothingDesign? Design { get; set; }

    public PlotFoil? Foil { get; set; }
}
