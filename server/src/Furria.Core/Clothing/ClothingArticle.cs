using Furria.Core.Club;
using Furria.Core.Media;

namespace Furria.Core.Clothing;

public sealed class ClothingArticle : ITimestamped
{
    public const int NameLength = 80;
    public const int MaxPriceCents = 100_000;

    public int Id { get; set; }

    public string Name { get; set; } = "";

    public ClothingArticleKind Kind { get; set; }

    public ClothingCategory Category { get; set; }

    public int BasePriceCents { get; set; }

    public ClothingSilhouette Silhouette { get; set; }

    public int? FrontPhotoId { get; set; }

    public int? BackPhotoId { get; set; }

    public bool IsPersonalisable { get; set; }

    public ClothingAudience Audience { get; set; }

    public int SortOrder { get; set; }

    public DateTimeOffset? ArchivedAt { get; set; }

    public DateTimeOffset CreatedAt { get; set; }

    public DateTimeOffset UpdatedAt { get; set; }

    public int VariantsVersion { get; set; }

    public MediaItem? FrontPhoto { get; set; }

    public MediaItem? BackPhoto { get; set; }

    public ICollection<ClothingArticleGroup> Groups { get; set; } = [];

    public ICollection<ClothingVariant> Variants { get; set; } = [];
}
