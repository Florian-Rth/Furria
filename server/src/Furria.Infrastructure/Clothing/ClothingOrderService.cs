using System.Diagnostics.Contracts;
using System.Linq.Expressions;
using Furria.Application.Clothing;
using Furria.Application.Results;
using Furria.Core.Clothing;
using Furria.Infrastructure.Media;
using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.Clothing;

public sealed partial class ClothingOrderService
{
    private readonly AppDbContext _dbContext;
    private readonly ClothingStockLedger _stockLedger;
    private readonly MediaPictures _pictures;
    private readonly TimeProvider _timeProvider;

    public ClothingOrderService(
        AppDbContext dbContext,
        ClothingStockLedger stockLedger,
        MediaPictures pictures,
        TimeProvider timeProvider
    )
    {
        _dbContext = dbContext;
        _stockLedger = stockLedger;
        _pictures = pictures;
        _timeProvider = timeProvider;
    }

    public async Task<Result<int>> PlaceAsync(ClothingOrderCommand command, CancellationToken ct)
    {
        var variantIds = command.Items.Select(item => item.ClothingVariantId).Distinct().ToList();
        var groupIds = await ClothingAudiences.GroupIdsOfAsync(
            _dbContext,
            command.PersonId,
            _timeProvider,
            ct
        );
        var unlocked = OrderableCheck(command, await VariantsAsync(variantIds, ct), groupIds);
        if (!unlocked.IsSuccess)
            return Result<int>.Carrying(unlocked);

        await using var transaction = await _dbContext.Database.BeginTransactionAsync(ct);
        await _stockLedger.LockVariantsAsync(variantIds, ct);
        var variants = await VariantsAsync(variantIds, ct);
        var orderable = OrderableCheck(command, variants, groupIds);
        if (!orderable.IsSuccess)
            return Result<int>.Carrying(orderable);

        var levels = await _stockLedger.LevelsAsync(variantIds, ct);
        var free = levels.ToDictionary(entry => entry.Key, entry => entry.Value.Free);
        var now = _timeProvider.GetUtcNow();
        var order = new ClothingOrder
        {
            PersonId = command.PersonId,
            PlacedByPersonId = command.PersonId,
            PlacedAt = now,
        };
        foreach (var item in command.Items)
        foreach (var _ in Enumerable.Range(0, item.Quantity))
            order.Lines.Add(NewLine(variants[item.ClothingVariantId], free, now));

        _dbContext.ClothingOrders.Add(order);
        await _dbContext.SaveChangesAsync(ct);
        await transaction.CommitAsync(ct);
        return Result<int>.Success(order.Id);
    }

    public Task<Result> CancelOwnLineAsync(
        int clothingOrderLineId,
        int personId,
        CancellationToken ct
    ) =>
        CancelAsync(
            new LineCancellation(
                clothingOrderLineId,
                personId,
                line => line.Order!.PersonId == personId,
                MemberCancellableCheck
            ),
            ct
        );

    public Task<Result> CancelLineAsync(ClothingLineCancelCommand command, CancellationToken ct) =>
        CancelAsync(
            new LineCancellation(
                command.ClothingOrderLineId,
                command.CancelledByPersonId,
                _ => true,
                ManagerCancellableCheck
            ),
            ct
        );

    private async Task<Result> CancelAsync(LineCancellation cancellation, CancellationToken ct)
    {
        var lines = _dbContext
            .ClothingOrderLines.Where(line => line.Id == cancellation.ClothingOrderLineId)
            .Where(cancellation.InScope);
        var variantId = await lines
            .Select(line => (int?)line.ClothingVariantId)
            .SingleOrDefaultAsync(ct);
        if (variantId is null)
            return Result.NotFound(ClothingMessages.UnknownOrderLine);

        await using var transaction = await _dbContext.Database.BeginTransactionAsync(ct);
        await _stockLedger.LockVariantsAsync([variantId.Value], ct);
        var line = await lines.SingleAsync(ct);
        var cancellable = cancellation.Check(line);
        if (!cancellable.IsSuccess)
            return cancellable;

        var heldUnit = line.HoldsUnit;
        line.State = ClothingOrderLineState.Cancelled;
        line.HoldsUnit = false;
        line.CancelledAt = _timeProvider.GetUtcNow();
        line.CancelledByPersonId = cancellation.CancelledByPersonId;
        await _dbContext.SaveChangesAsync(ct);
        if (heldUnit)
            await _stockLedger.AllocateAsync(variantId.Value, ct);

        await transaction.CommitAsync(ct);
        return Result.Success();
    }

    private Task<Dictionary<int, ClothingVariant>> VariantsAsync(
        IReadOnlyCollection<int> variantIds,
        CancellationToken ct
    ) =>
        _dbContext
            .ClothingVariants.AsNoTracking()
            .Include(variant => variant.Article!)
                .ThenInclude(article => article.Groups)
            .Where(variant => variantIds.Contains(variant.Id))
            .ToDictionaryAsync(variant => variant.Id, ct);

    [Pure]
    private static Result OrderableCheck(
        ClothingOrderCommand command,
        IReadOnlyDictionary<int, ClothingVariant> variants,
        IReadOnlyCollection<int> groupIds
    )
    {
        if (
            command.Items.Any(item =>
                !variants.TryGetValue(item.ClothingVariantId, out var variant)
                || !ClothingAudiences.IsVisibleTo(variant.Article!, groupIds)
            )
        )
            return Result.NotFound(ClothingMessages.UnknownCartVariant);

        if (variants.Values.Any(variant => !IsOrderable(variant)))
            return Result.Conflict(ClothingMessages.NotOrderable);

        return HasMoreThanOneLoanPerArticle(command, variants)
            ? Result.Validation(ClothingMessages.OneLoanPerOrder)
            : Result.Success();
    }

    private static ClothingOrderLine NewLine(
        ClothingVariant variant,
        Dictionary<int, int> free,
        DateTimeOffset now
    )
    {
        var line = new ClothingOrderLine
        {
            ClothingVariantId = variant.Id,
            UnitPriceCents = variant.Article!.BasePriceCents + variant.SurchargeCents,
            State = ClothingOrderLineState.Open,
            Supply = ClothingSupply.Waiting,
        };
        if (free[variant.Id] > 0)
        {
            free[variant.Id]--;
            ClothingStockLedger.Reserve(line, now);
        }
        return line;
    }

    [Pure]
    private static Result ManagerCancellableCheck(ClothingOrderLine line) =>
        line.State == ClothingOrderLineState.Open
            ? Result.Success()
            : Result.Conflict(ClothingMessages.LineNotOpen);

    [Pure]
    private static Result MemberCancellableCheck(ClothingOrderLine line)
    {
        var open = ManagerCancellableCheck(line);
        if (!open.IsSuccess)
            return open;

        return LineReadiness.IsCancellableByMember(line.State, line.HoldsUnit)
            ? Result.Success()
            : Result.Conflict(ClothingMessages.LineReady);
    }

    [Pure]
    private static bool IsOrderable(ClothingVariant variant) =>
        variant.IsActive && variant.Article!.ArchivedAt is null;

    [Pure]
    private static bool HasMoreThanOneLoanPerArticle(
        ClothingOrderCommand command,
        IReadOnlyDictionary<int, ClothingVariant> variants
    ) =>
        command
            .Items.Select(item => (Variant: variants[item.ClothingVariantId], item.Quantity))
            .Where(pair => pair.Variant.Article!.Kind == ClothingArticleKind.Loan)
            .GroupBy(pair => pair.Variant.ClothingArticleId)
            .Any(article => article.Sum(pair => pair.Quantity) > 1);

    private sealed record LineCancellation(
        int ClothingOrderLineId,
        int? CancelledByPersonId,
        Expression<Func<ClothingOrderLine, bool>> InScope,
        Func<ClothingOrderLine, Result> Check
    );
}
