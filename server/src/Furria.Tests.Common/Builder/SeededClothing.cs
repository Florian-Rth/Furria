namespace Furria.Tests.Common.Builder;

public sealed record SeededClothing(
    IReadOnlyDictionary<string, int> ArticleIds,
    IReadOnlyDictionary<string, int> VariantIds,
    IReadOnlyDictionary<string, int> OrderIds,
    IReadOnlyDictionary<string, int> LineIds,
    IReadOnlyDictionary<string, int> PaymentIds,
    IReadOnlyDictionary<string, int> LoanIds,
    IReadOnlyDictionary<string, int> BatchIds
);
