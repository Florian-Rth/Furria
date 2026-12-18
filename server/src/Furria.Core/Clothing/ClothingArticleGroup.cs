using Furria.Core.Groups;

namespace Furria.Core.Clothing;

public sealed class ClothingArticleGroup
{
    public int ClothingArticleId { get; set; }

    public int GroupId { get; set; }

    public ClothingArticle? Article { get; set; }

    public Group? Group { get; set; }
}
