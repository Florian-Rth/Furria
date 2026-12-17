using Furria.Core.Clothing;

namespace Furria.Application.Clothing;

public sealed record PrintReferenceAreaSummary(
    PrintPlacement Placement,
    string ArticleName,
    string? ColourHex,
    int MaxWidthMm,
    int MaxHeightMm
);
