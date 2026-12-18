using System.Diagnostics.Contracts;
using FluentValidation;
using Furria.Application.Clothing;
using Furria.Core.Clothing;

namespace Furria.Api.Endpoints.Clothing;

internal static class ClothingBatchRules
{
    private const int MaxQuantities = 500;
    private const string QuantityVariantMessage =
        "Jede Variante kommt höchstens einmal vor und hat eine positive ID.";

    private static readonly string TitleMessage =
        $"Der Titel hat 1 bis {ClothingBatch.TitleLength} Zeichen.";
    private static readonly string ExpectedDeliveryMessage =
        $"Die Lieferangabe hat 1 bis {ClothingBatch.ExpectedDeliveryLength} Zeichen.";
    private static readonly string ArticlesMessage =
        $"Eine Sammelbestellung hat 1 bis {ClothingBatch.MaxArticles} verschiedene Artikel.";
    private static readonly string QuantityMessage =
        $"Eine Menge hat 1 bis {ClothingStockMovement.MaxQuantity} Stück.";
    private static readonly string ReceivedMessage =
        $"Eine eingetroffene Menge hat 0 bis {ClothingStockMovement.MaxQuantity} Stück.";
    private static readonly string TooManyQuantitiesMessage =
        $"Höchstens {MaxQuantities} Varianten auf einmal.";

    internal static void BatchData<T>(
        this AbstractValidator<T> validator,
        Func<T, ClothingBatchFields> fieldsOf
    )
    {
        validator
            .RuleFor(request => fieldsOf(request).Title)
            .Must(title => FitsLength(title, ClothingBatch.TitleLength))
            .WithMessage(TitleMessage)
            .OverridePropertyName("title");
        validator
            .RuleFor(request => fieldsOf(request).ExpectedDeliveryText)
            .Must(text => text is null || FitsLength(text, ClothingBatch.ExpectedDeliveryLength))
            .WithMessage(ExpectedDeliveryMessage)
            .OverridePropertyName("expectedDeliveryText");
        validator
            .RuleFor(request => fieldsOf(request).ClothingArticleIds)
            .Must(ids =>
                ids is { Count: > 0 and <= ClothingBatch.MaxArticles }
                && ids.All(id => id > 0)
                && ids.Distinct().Count() == ids.Count
            )
            .WithMessage(ArticlesMessage)
            .OverridePropertyName("clothingArticleIds");
        validator
            .RuleFor(request => fieldsOf(request).StockQuantities)
            .Quantities(minimum: 1, QuantityMessage)
            .OverridePropertyName("stockQuantities");
    }

    internal static IRuleBuilderOptions<
        T,
        IReadOnlyList<ClothingBatchQuantityDto>
    > ReceivedQuantities<T>(this IRuleBuilder<T, IReadOnlyList<ClothingBatchQuantityDto>> rule) =>
        rule.Quantities(minimum: 0, ReceivedMessage);

    private static IRuleBuilderOptions<T, IReadOnlyList<ClothingBatchQuantityDto>> Quantities<T>(
        this IRuleBuilder<T, IReadOnlyList<ClothingBatchQuantityDto>> rule,
        int minimum,
        string message
    ) =>
        rule.NotNull()
            .Must(quantities => quantities is null || quantities.Count <= MaxQuantities)
            .WithMessage(TooManyQuantitiesMessage)
            .Must(HasDistinctVariants)
            .WithMessage(QuantityVariantMessage)
            .Must(quantities =>
                quantities is null
                || quantities.All(quantity =>
                    quantity.Quantity >= minimum
                    && quantity.Quantity <= ClothingStockMovement.MaxQuantity
                )
            )
            .WithMessage(message);

    [Pure]
    internal static ClothingBatchCommand ToCommand(ClothingBatchFields fields) =>
        new()
        {
            Title = fields.Title.Trim(),
            OrderDeadline = fields.OrderDeadline,
            ExpectedDeliveryText = fields.ExpectedDeliveryText?.Trim(),
            ClothingArticleIds = fields.ClothingArticleIds,
            StockQuantities = [.. fields.StockQuantities.Select(quantity => quantity.ToQuantity())],
        };

    [Pure]
    private static bool HasDistinctVariants(IReadOnlyList<ClothingBatchQuantityDto>? quantities) =>
        quantities is null
        || (
            quantities.All(quantity => quantity.ClothingVariantId > 0)
            && quantities.Select(quantity => quantity.ClothingVariantId).Distinct().Count()
                == quantities.Count
        );

    [Pure]
    private static bool FitsLength(string? value, int maxLength) =>
        !string.IsNullOrWhiteSpace(value) && value.Trim().Length <= maxLength;
}
