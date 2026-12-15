namespace Furria.Application.Clothing;

public sealed record ClothingDesignSummary
{
    public required int ClothingDesignId { get; init; }

    public required string? TemplateName { get; init; }

    public required IReadOnlyList<ClothingDesignAreaSummary> Areas { get; init; }
}
