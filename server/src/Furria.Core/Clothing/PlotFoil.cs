using Furria.Core.Club;

namespace Furria.Core.Clothing;

public sealed class PlotFoil : ITimestamped
{
    public const int NameLength = 40;
    public const int MaxSortOrder = 10_000;

    public int Id { get; set; }

    public string Name { get; set; } = "";

    public string ColourHex { get; set; } = "";

    public PlotFoilMaterial Material { get; set; }

    public bool IsInStock { get; set; }

    public int SortOrder { get; set; }

    public DateTimeOffset? RetiredAt { get; set; }

    public DateTimeOffset CreatedAt { get; set; }

    public DateTimeOffset UpdatedAt { get; set; }
}
