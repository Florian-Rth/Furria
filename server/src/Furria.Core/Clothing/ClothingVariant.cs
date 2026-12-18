using Furria.Core.Club;

namespace Furria.Core.Clothing;

public sealed class ClothingVariant : ITimestamped
{
    public const int ColourNameLength = 40;
    public const int SizeLength = 16;
    public const int MaxSurchargeCents = 10_000;
    public const int MaxVariantsPerArticle = 120;

    public int Id { get; set; }

    public int ClothingArticleId { get; set; }

    public string ColourName { get; set; } = "";

    public string ColourHex { get; set; } = "";

    public string Size { get; set; } = "";

    public int SortOrder { get; set; }

    public int SurchargeCents { get; set; }

    public bool IsActive { get; set; }

    public DateTimeOffset CreatedAt { get; set; }

    public DateTimeOffset UpdatedAt { get; set; }

    public ClothingArticle? Article { get; set; }
}
