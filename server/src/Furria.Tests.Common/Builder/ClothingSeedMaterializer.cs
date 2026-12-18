using Furria.Core.Clothing;
using Furria.Infrastructure.Persistence;

namespace Furria.Tests.Common.Builder;

internal static class ClothingSeedMaterializer
{
    internal static async Task<SeededClothing> InsertAsync(
        AppDbContext dbContext,
        ClothingSeedBuilder recorded,
        IReadOnlyDictionary<string, int> groupIds,
        IReadOnlyDictionary<string, int> personIds,
        DateTimeOffset now,
        CancellationToken ct
    )
    {
        var articles = new Dictionary<string, ClothingArticle>(StringComparer.Ordinal);
        for (var index = 0; index < recorded.Articles.Count; index++)
        {
            var intent = recorded.Articles[index];
            articles.Add(intent.Alias, NewArticle(intent, index + 1, groupIds));
        }
        dbContext.ClothingArticles.AddRange(articles.Values);

        var variants = new Dictionary<string, ClothingVariant>(StringComparer.Ordinal);
        for (var index = 0; index < recorded.Variants.Count; index++)
        {
            var intent = recorded.Variants[index];
            variants.Add(intent.Alias, NewVariant(intent, index + 1, articles));
        }
        dbContext.ClothingVariants.AddRange(variants.Values);

        dbContext.ClothingStockMovements.AddRange(
            recorded.Receipts.Select(intent => new ClothingStockMovement
            {
                Variant = Required(variants, intent.VariantAlias, "ClothingVariant"),
                Kind = ClothingStockMovementKind.Receipt,
                Quantity = intent.Quantity,
                At = now,
            })
        );

        var batches = recorded.Batches.ToDictionary(
            intent => intent.Alias,
            intent => NewBatch(intent, articles, now),
            StringComparer.Ordinal
        );
        dbContext.ClothingBatches.AddRange(batches.Values);
        dbContext.ClothingBatchStockQuantities.AddRange(
            recorded.BatchQuantities.Select(intent => new ClothingBatchStockQuantity
            {
                Batch = Required(batches, intent.BatchAlias, "ClothingBatch"),
                Variant = Required(variants, intent.VariantAlias, "ClothingVariant"),
                Quantity = intent.Quantity,
            })
        );

        var orders = recorded.Orders.ToDictionary(
            intent => intent.Alias,
            intent => new ClothingOrder
            {
                PersonId = SeedAliases.RequireId(personIds, intent.PersonAlias, "Person"),
                PlacedByPersonId = SeedAliases.RequireId(personIds, intent.PersonAlias, "Person"),
                PlacedAt = intent.PlacedAt,
            },
            StringComparer.Ordinal
        );
        dbContext.ClothingOrders.AddRange(orders.Values);

        var lines = recorded.Lines.ToDictionary(
            intent => intent.Alias,
            intent => NewLine(intent, orders, variants, batches, now),
            StringComparer.Ordinal
        );
        dbContext.ClothingOrderLines.AddRange(lines.Values);
        FreezeOrderedBatches(recorded, batches, variants);

        var payments = recorded.Payments.ToDictionary(
            intent => intent.Alias,
            intent => new ClothingPayment
            {
                Order = Required(orders, intent.OrderAlias, "ClothingOrder"),
                RequestKey = Guid.NewGuid(),
                AmountCents = intent.AmountCents,
                BookedAt = now,
                UndoneAt = intent.IsUndone ? now : null,
            },
            StringComparer.Ordinal
        );
        dbContext.ClothingPayments.AddRange(payments.Values);

        var loans = recorded.Loans.ToDictionary(
            intent => intent.Alias,
            intent => new ClothingLoan
            {
                PersonId = SeedAliases.RequireId(personIds, intent.PersonAlias, "Person"),
                Variant = Required(variants, intent.VariantAlias, "ClothingVariant"),
                SinceOn = intent.SinceOn,
                EndedOn = intent.EndedOn,
                Ending = intent.EndedOn is null ? null : ClothingLoanEnding.Returned,
            },
            StringComparer.Ordinal
        );
        dbContext.ClothingLoans.AddRange(loans.Values);

        await dbContext.SaveChangesAsync(ct);

        return new SeededClothing(
            articles.ToDictionary(entry => entry.Key, entry => entry.Value.Id),
            variants.ToDictionary(entry => entry.Key, entry => entry.Value.Id),
            orders.ToDictionary(entry => entry.Key, entry => entry.Value.Id),
            lines.ToDictionary(entry => entry.Key, entry => entry.Value.Id),
            payments.ToDictionary(entry => entry.Key, entry => entry.Value.Id),
            loans.ToDictionary(entry => entry.Key, entry => entry.Value.Id),
            batches.ToDictionary(entry => entry.Key, entry => entry.Value.Id)
        );
    }

    private static void FreezeOrderedBatches(
        ClothingSeedBuilder recorded,
        IReadOnlyDictionary<string, ClothingBatch> batches,
        IReadOnlyDictionary<string, ClothingVariant> variants
    )
    {
        foreach (var (alias, batch) in batches)
        {
            if (!ClothingBatch.HasBeenOrdered(batch.State))
                continue;

            var lineCounts = recorded
                .Lines.Where(line =>
                    line.BatchAlias == alias && line.State != ClothingOrderLineState.Cancelled
                )
                .CountBy(line => line.VariantAlias)
                .ToDictionary(StringComparer.Ordinal);
            var stockQuantities = recorded
                .BatchQuantities.Where(quantity => quantity.BatchAlias == alias)
                .ToDictionary(
                    quantity => quantity.VariantAlias,
                    quantity => quantity.Quantity,
                    StringComparer.Ordinal
                );
            foreach (var variantAlias in lineCounts.Keys.Union(stockQuantities.Keys))
            {
                var lineCount = lineCounts.GetValueOrDefault(variantAlias);
                batch.VariantOrders.Add(
                    new ClothingBatchVariantOrder
                    {
                        Variant = Required(variants, variantAlias, "ClothingVariant"),
                        LineCount = lineCount,
                        OrderedQuantity =
                            lineCount + stockQuantities.GetValueOrDefault(variantAlias),
                    }
                );
            }
        }
    }

    private static ClothingOrderLine NewLine(
        ClothingSeedBuilder.ClothingOrderLineIntent intent,
        IReadOnlyDictionary<string, ClothingOrder> orders,
        IReadOnlyDictionary<string, ClothingVariant> variants,
        IReadOnlyDictionary<string, ClothingBatch> batches,
        DateTimeOffset now
    )
    {
        var variant = Required(variants, intent.VariantAlias, "ClothingVariant");
        var holdsUnit =
            intent.Supply == ClothingSupply.Stock && intent.State == ClothingOrderLineState.Open;
        return new ClothingOrderLine
        {
            Order = Required(orders, intent.OrderAlias, "ClothingOrder"),
            Variant = variant,
            UnitPriceCents = variant.Article!.BasePriceCents + variant.SurchargeCents,
            Supply = intent.Supply,
            Batch = intent.BatchAlias is null
                ? null
                : Required(batches, intent.BatchAlias, "ClothingBatch"),
            HoldsUnit = holdsUnit,
            State = intent.State,
            ReadyAt = holdsUnit ? now : null,
            CancelledAt = intent.State == ClothingOrderLineState.Cancelled ? now : null,
            HandedOutAt = intent.State == ClothingOrderLineState.HandedOut ? now : null,
        };
    }

    private static ClothingBatch NewBatch(
        ClothingSeedBuilder.ClothingBatchIntent intent,
        IReadOnlyDictionary<string, ClothingArticle> articles,
        DateTimeOffset now
    ) =>
        new()
        {
            Title = intent.Title,
            OrderDeadline = intent.OrderDeadline,
            ExpectedDeliveryText = intent.ExpectedDeliveryText,
            State = intent.State,
            OpenedAt = now.AddDays(-7),
            OrderedAt = intent.State is ClothingBatchState.Ordered or ClothingBatchState.Arrived
                ? now
                : null,
            ArrivedAt = intent.State == ClothingBatchState.Arrived ? now : null,
            CancelledAt = intent.State == ClothingBatchState.Cancelled ? now : null,
            Articles =
            [
                .. intent.ArticleAliases.Select(alias => new ClothingBatchArticle
                {
                    Article = Required(articles, alias, "ClothingArticle"),
                }),
            ],
        };

    private static TValue Required<TValue>(
        IReadOnlyDictionary<string, TValue> entities,
        string alias,
        string kind
    ) =>
        entities.TryGetValue(alias, out var entity)
            ? entity
            : throw new KeyNotFoundException($"Unknown {kind} alias \"{alias}\".");

    private static ClothingArticle NewArticle(
        ClothingSeedBuilder.ClothingArticleIntent intent,
        int sortOrder,
        IReadOnlyDictionary<string, int> groupIds
    ) =>
        new()
        {
            Name = intent.Name,
            Kind = intent.Kind,
            Category = intent.Category,
            BasePriceCents = intent.BasePriceCents,
            Silhouette = intent.Silhouette,
            IsPersonalisable = intent.IsPersonalisable,
            Audience =
                intent.GroupAliases.Count == 0
                    ? ClothingAudience.AllMembers
                    : ClothingAudience.Groups,
            SortOrder = sortOrder,
            ArchivedAt = intent.ArchivedAt,
            Groups =
            [
                .. intent.GroupAliases.Select(alias => new ClothingArticleGroup
                {
                    GroupId = SeedAliases.RequireId(groupIds, alias, "Group"),
                }),
            ],
        };

    private static ClothingVariant NewVariant(
        ClothingSeedBuilder.ClothingVariantIntent intent,
        int sortOrder,
        IReadOnlyDictionary<string, ClothingArticle> articles
    ) =>
        new()
        {
            Article = articles.TryGetValue(intent.ArticleAlias, out var article)
                ? article
                : throw new KeyNotFoundException(
                    $"Unknown ClothingArticle alias \"{intent.ArticleAlias}\"."
                ),
            ColourName = intent.ColourName,
            ColourHex = intent.ColourHex,
            Size = intent.Size,
            SurchargeCents = intent.SurchargeCents,
            IsActive = intent.IsActive,
            SortOrder = sortOrder,
        };
}
