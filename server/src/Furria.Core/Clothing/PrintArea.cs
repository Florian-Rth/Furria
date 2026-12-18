using Furria.Core.Club;

namespace Furria.Core.Clothing;

public sealed class PrintArea : ITimestamped
{
    public const int NameLength = 40;
    public const int SmallestSideMm = 10;
    public const int LargestSideMm = 600;

    public int Id { get; set; }

    public int ClothingArticleId { get; set; }

    public string Name { get; set; } = "";

    public PrintSide Side { get; set; }

    public PrintPlacement Placement { get; set; }

    public double RectLeft { get; set; }

    public double RectTop { get; set; }

    public double RectWidth { get; set; }

    public double RectHeight { get; set; }

    public int MaxWidthMm { get; set; }

    public int MaxHeightMm { get; set; }

    public int SortOrder { get; set; }

    public DateTimeOffset CreatedAt { get; set; }

    public DateTimeOffset UpdatedAt { get; set; }

    public ClothingArticle? Article { get; set; }
}
