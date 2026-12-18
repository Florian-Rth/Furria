using System.Diagnostics.Contracts;
using System.Linq.Expressions;
using Furria.Application.Clothing;
using Furria.Application.Results;
using Furria.Core.Clothing;
using Furria.Infrastructure.Media;
using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace Furria.Infrastructure.Clothing;

public sealed partial class ClothingOrderService
{
    private const string RequestKeyIndex = "ix_clothing_order_placed_by_person_id_request_key";

    private readonly AppDbContext _dbContext;
    private readonly ClothingStockLedger _stockLedger;
    private readonly ClothingBatches _batches;
    private readonly ClothingPushes _pushes;
    private readonly ClothingDesignService _designs;
    private readonly MediaPictures _pictures;
    private readonly TimeProvider _timeProvider;

    public ClothingOrderService(
        AppDbContext dbContext,
        ClothingStockLedger stockLedger,
        ClothingBatches batches,
        ClothingPushes pushes,
        ClothingDesignService designs,
        MediaPictures pictures,
        TimeProvider timeProvider
    )
    {
        _dbContext = dbContext;
        _stockLedger = stockLedger;
        _batches = batches;
        _pushes = pushes;
        _designs = designs;
        _pictures = pictures;
        _timeProvider = timeProvider;
    }

    public async Task<Result<int>> PlaceAsync(ClothingOrderCommand command, CancellationToken ct)
    {
        try
        {
            return await PlaceOnceAsync(command, ct);
        }
        catch (DbUpdateException exception) when (IsRepeatedRequest(exception))
        {
            _dbContext.ChangeTracker.Clear();
            if (await OrderOfRequestAsync(command, ct) is { } placedConcurrently)
                return Result<int>.Success(placedConcurrently);
            throw;
        }
    }

    private async Task<Result<int>> PlaceOnceAsync(
        ClothingOrderCommand command,
        CancellationToken ct
    )
    {
        if (await OrderOfRequestAsync(command, ct) is { } placedBefore)
            return Result<int>.Success(placedBefore);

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
        await _batches.ShareOpenAsync(ct);
        await _stockLedger.LockVariantsAsync(variantIds, ct);
        if (await OrderOfRequestAsync(command, ct) is { } placedMeanwhile)
            return Result<int>.Success(placedMeanwhile);

        var variants = await VariantsAsync(variantIds, ct);
        var orderable = OrderableCheck(command, variants, groupIds);
        if (!orderable.IsSuccess)
            return Result<int>.Carrying(orderable);

        var basis = await _designs.BasisOfAsync(command.PersonId, groupIds, ct);
        var designs = await DesignsAsync(command, basis, variants, ct);
        if (!designs.IsSuccess)
            return Result<int>.Carrying(designs);

        var levels = await _stockLedger.LevelsAsync(variantIds, ct);
        var free = levels.ToDictionary(entry => entry.Key, entry => entry.Value.Free);
        var now = _timeProvider.GetUtcNow();
        var collecting = await _batches.CollectingAsync(now, ct);
        var order = new ClothingOrder
        {
            PersonId = command.PersonId,
            PlacedByPersonId = command.PersonId,
            PlacedAt = now,
            RequestKey = command.RequestKey,
        };
        foreach (var (item, index) in command.Items.Select((item, index) => (item, index)))
        foreach (var _ in Enumerable.Range(0, item.Quantity))
            order.Lines.Add(
                NewLine(
                    variants[item.ClothingVariantId],
                    designs.Value.GetValueOrDefault(index),
                    free,
                    collecting,
                    now
                )
            );

        _dbContext.ClothingOrders.Add(order);
        await _dbContext.SaveChangesAsync(ct);
        await _pushes.StageNewOrderAsync(order.Id, ct);
        await transaction.CommitAsync(ct);
        return Result<int>.Success(order.Id);
    }

    private async Task<Result<Dictionary<int, ClothingDesign>>> DesignsAsync(
        ClothingOrderCommand command,
        DesignBasis basis,
        IReadOnlyDictionary<int, ClothingVariant> variants,
        CancellationToken ct
    )
    {
        var designs = new Dictionary<int, ClothingDesign>();
        foreach (var (item, index) in command.Items.Select((item, index) => (item, index)))
        {
            if (item.Design is not { } draft)
                continue;

            var design = await _designs.DesignOfAsync(
                basis,
                variants[item.ClothingVariantId].ClothingArticleId,
                draft,
                ct
            );
            if (!design.IsSuccess)
                return Result<Dictionary<int, ClothingDesign>>.Carrying(design);
            if (IsPriceChangedSinceQuote(item, design.Value))
                return Result<Dictionary<int, ClothingDesign>>.Conflict(
                    PrintMessages.PrintPriceChanged,
                    PrintMessages.PrintPriceChangedField
                );

            designs[index] = design.Value;
        }
        return Result<Dictionary<int, ClothingDesign>>.Success(designs);
    }

    [Pure]
    private static bool IsPriceChangedSinceQuote(ClothingOrderItem item, ClothingDesign design) =>
        item.ExpectedPrintPriceCents is { } quoted && quoted != design.PrintPriceCents;

    private Task<int?> OrderOfRequestAsync(ClothingOrderCommand command, CancellationToken ct) =>
        OrderOfRequestAsync(command.PersonId, command.RequestKey, ct);

    private async Task<int?> OrderOfRequestAsync(
        int? placedByPersonId,
        Guid requestKey,
        CancellationToken ct
    )
    {
        if (placedByPersonId is null)
            return null;

        return await _dbContext
            .ClothingOrders.AsNoTracking()
            .Where(order =>
                order.PlacedByPersonId == placedByPersonId && order.RequestKey == requestKey
            )
            .Select(order => (int?)order.Id)
            .SingleOrDefaultAsync(ct);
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
                (line, _) => ManagerCancellableCheck(line)
            ),
            ct
        );

    private async Task<Result> CancelAsync(LineCancellation cancellation, CancellationToken ct)
    {
        var lines = _dbContext
            .ClothingOrderLines.Where(line => line.Id == cancellation.ClothingOrderLineId)
            .Where(cancellation.InScope);
        var target = await lines
            .Select(line => new { line.ClothingVariantId, line.ClothingOrderId })
            .SingleOrDefaultAsync(ct);
        if (target is null)
            return Result.NotFound(ClothingMessages.UnknownOrderLine);

        await using var transaction = await _dbContext.Database.BeginTransactionAsync(ct);
        await _stockLedger.LockVariantsAsync([target.ClothingVariantId], ct);
        await _stockLedger.LockOrderAsync(target.ClothingOrderId, ct);
        var line = await lines.Include(row => row.Batch).SingleAsync(ct);
        var cancellable = cancellation.Check(line, _timeProvider.GetUtcNow());
        if (!cancellable.IsSuccess)
            return cancellable;
        if (await IsPaidAboveRestAsync(line, ct))
            return Result.Conflict(ClothingMessages.PaidAboveRest);

        var heldUnit = CancelLine(
            line,
            cancellation.CancelledByPersonId,
            _timeProvider.GetUtcNow()
        );
        await _dbContext.SaveChangesAsync(ct);
        if (heldUnit)
            await _stockLedger.AllocateAsync(target.ClothingVariantId, ct);

        await transaction.CommitAsync(ct);
        return Result.Success();
    }

    private bool CancelLine(ClothingOrderLine line, int? cancelledByPersonId, DateTimeOffset now)
    {
        var heldUnit = line.HoldsUnit;
        if (heldUnit && line.PrintedAt is not null)
        {
            _stockLedger.BookPressedWriteOff(line, cancelledByPersonId, now);
            heldUnit = false;
        }

        line.State = ClothingOrderLineState.Cancelled;
        line.HoldsUnit = false;
        line.CancelledAt = now;
        line.CancelledByPersonId = cancelledByPersonId;
        return heldUnit;
    }

    private async Task<bool> IsPaidAboveRestAsync(ClothingOrderLine line, CancellationToken ct)
    {
        var rest = await _dbContext
            .ClothingOrderLines.Where(other =>
                other.ClothingOrderId == line.ClothingOrderId && other.Id != line.Id
            )
            .Select(other => new
            {
                other.State,
                PriceCents = other.UnitPriceCents + other.PrintPriceCents,
            })
            .ToListAsync(ct);
        var payments = await _dbContext
            .ClothingPayments.Where(payment => payment.ClothingOrderId == line.ClothingOrderId)
            .Select(payment => new { payment.AmountCents, payment.UndoneAt })
            .ToListAsync(ct);
        return ClothingOrderMoney.PaidOf(
                payments.Select(payment => (payment.AmountCents, payment.UndoneAt))
            ) > ClothingOrderMoney.TotalOf(rest.Select(other => (other.State, other.PriceCents)));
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
        ClothingDesign? design,
        Dictionary<int, int> free,
        CollectingBatch? collecting,
        DateTimeOffset now
    )
    {
        var line = new ClothingOrderLine
        {
            ClothingVariantId = variant.Id,
            UnitPriceCents = PriceOf(variant),
            PrintPriceCents = design?.PrintPriceCents ?? 0,
            Design = design,
            State = ClothingOrderLineState.Open,
            Supply = ClothingSupply.Waiting,
        };
        if (collecting?.ClothingArticleIds.Contains(variant.ClothingArticleId) == true)
        {
            line.Supply = ClothingSupply.Batch;
            line.ClothingBatchId = collecting.ClothingBatchId;
        }
        else if (free[variant.Id] > 0)
        {
            free[variant.Id]--;
            ClothingStockLedger.Reserve(line, now);
        }
        return line;
    }

    [Pure]
    private static bool IsRepeatedRequest(DbUpdateException exception) =>
        exception.InnerException
            is PostgresException
            {
                SqlState: PostgresErrorCodes.UniqueViolation,
                ConstraintName: RequestKeyIndex,
            };

    [Pure]
    private static int PriceOf(ClothingVariant variant) =>
        variant.Article!.BasePriceCents + variant.SurchargeCents;

    [Pure]
    private static Result ManagerCancellableCheck(ClothingOrderLine line) =>
        line.State == ClothingOrderLineState.Open
            ? Result.Success()
            : Result.Conflict(ClothingMessages.LineNotOpen);

    [Pure]
    private static Result MemberCancellableCheck(ClothingOrderLine line, DateTimeOffset now)
    {
        var open = ManagerCancellableCheck(line);
        if (!open.IsSuccess)
            return open;
        if (LineReadiness.IsReady(line))
            return Result.Conflict(ClothingMessages.LineReady);
        if (line.PlotStartedAt is not null)
            return Result.Conflict(ClothingMessages.PlotStarted);

        return LineReadiness.IsCancellableByMember(
            FactsOf(line),
            line.PlotStartedAt,
            BatchDeadlineOf(line.Supply, line.Batch?.OrderDeadline),
            now
        )
            ? Result.Success()
            : Result.Conflict(ClothingMessages.BatchLineClosed);
    }

    [Pure]
    private static ClothingOrderLineFacts FactsOf(ClothingOrderLine line) =>
        new(
            line.State,
            line.HoldsUnit,
            LineReadiness.AwaitsPrint(line.ClothingDesignId, line.PrintedAt)
        );

    [Pure]
    private static DateTimeOffset? BatchDeadlineOf(
        ClothingSupply supply,
        DateTimeOffset? orderDeadline
    ) => supply == ClothingSupply.Batch ? orderDeadline : null;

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
        Func<ClothingOrderLine, DateTimeOffset, Result> Check
    );
}
