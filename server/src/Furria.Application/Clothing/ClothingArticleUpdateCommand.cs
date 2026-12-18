namespace Furria.Application.Clothing;

public sealed record ClothingArticleUpdateCommand
{
    public required int ClothingArticleId { get; init; }

    public required ClothingArticleSettings Settings { get; init; }
}
