namespace Furria.Application.Clothing;

public sealed record ClothingDesignQuoteQuery
{
    public required int PersonId { get; init; }

    public required int ClothingArticleId { get; init; }

    public required ClothingDesignDraft Design { get; init; }
}
