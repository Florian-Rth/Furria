namespace Furria.Tests.Common.Builder;

public sealed record SeededClothing(
    IReadOnlyDictionary<string, int> ArticleIds,
    IReadOnlyDictionary<string, int> VariantIds
);
