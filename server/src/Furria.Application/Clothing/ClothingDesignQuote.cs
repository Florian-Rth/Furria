namespace Furria.Application.Clothing;

public sealed record ClothingDesignQuote
{
    public required int PrintPriceCents { get; init; }

    public required IReadOnlyList<ClothingDesignAreaQuote> Areas { get; init; }
}

public sealed record ClothingDesignAreaQuote(
    int PrintAreaId,
    double DesignHeightMm,
    int PriceCents
);
