namespace Furria.Application.Clothing;

public sealed record PrintAreasCommand
{
    public required int ClothingArticleId { get; init; }

    public required IReadOnlyList<PrintAreaSettings> Areas { get; init; }
}
