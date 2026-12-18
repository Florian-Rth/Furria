using System.Diagnostics.Contracts;
using Furria.Application.Clothing;
using Furria.Application.Results;
using Furria.Core.Clothing;
using Furria.Core.Club;
using Furria.Infrastructure.Registry;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.Clothing;

public sealed partial class ClothingOrderService
{
    public async Task<Result> HandOutAsync(ClothingHandOutCommand command, CancellationToken ct)
    {
        var lineIds = command.ClothingOrderLineIds.Distinct().ToList();
        if (
            !await _dbContext.ClothingOrders.AnyAsync(
                order => order.Id == command.ClothingOrderId,
                ct
            )
        )
            return Result.NotFound(ClothingMessages.UnknownOrder);

        var lines = _dbContext.ClothingOrderLines.Where(line =>
            line.ClothingOrderId == command.ClothingOrderId && lineIds.Contains(line.Id)
        );
        var variantIds = await lines.Select(line => line.ClothingVariantId).ToListAsync(ct);
        if (variantIds.Count != lineIds.Count)
            return Result.NotFound(ClothingMessages.UnknownOrderLine);

        await using var transaction = await _dbContext.Database.BeginTransactionAsync(ct);
        await _stockLedger.LockVariantsAsync(variantIds, ct);
        var tracked = await lines
            .Include(line => line.Order)
            .Include(line => line.Variant!)
                .ThenInclude(variant => variant.Article)
            .OrderBy(line => line.Id)
            .ToListAsync(ct);
        if (!tracked.TrueForAll(LineReadiness.IsReady))
            return Result.Conflict(ClothingMessages.LineNotReady);

        HandOver(
            tracked,
            command.ByPersonId,
            LoanVariantIdsOf(tracked.Select(line => line.Variant!))
        );
        await _dbContext.SaveChangesAsync(ct);
        await transaction.CommitAsync(ct);
        return Result.Success();
    }

    public async Task<Result<int>> ProvideAsync(
        ClothingProvisionCommand command,
        CancellationToken ct
    )
    {
        try
        {
            return await ProvideOnceAsync(command, ct);
        }
        catch (DbUpdateException exception) when (IsRepeatedRequest(exception))
        {
            _dbContext.ChangeTracker.Clear();
            if (await OrderOfRequestAsync(command, ct) is { } providedConcurrently)
                return Result<int>.Success(providedConcurrently);
            throw;
        }
    }

    private Task<int?> OrderOfRequestAsync(
        ClothingProvisionCommand command,
        CancellationToken ct
    ) => OrderOfRequestAsync(command.ByPersonId, command.RequestKey, ct);

    private async Task<Result<int>> ProvideOnceAsync(
        ClothingProvisionCommand command,
        CancellationToken ct
    )
    {
        if (await OrderOfRequestAsync(command, ct) is { } providedBefore)
            return Result<int>.Success(providedBefore);

        var people = _dbContext.People.AsNoTracking().Where(row => row.Id == command.PersonId);
        var person = await people.Select(row => new { row.ArchivedOn }).SingleOrDefaultAsync(ct);
        if (person is null)
            return Result<int>.NotFound(ClothingMessages.UnknownPerson);
        if (person.ArchivedOn is not null)
            return Result<int>.Conflict(ClothingMessages.ArchivedPerson);
        if (
            !await people.AnyAsync(
                AffiliationQuery.IsAffiliatedOn(ClubClock.Today(_timeProvider)),
                ct
            )
        )
            return Result<int>.Conflict(ClothingMessages.NotAffiliatedPerson);

        var variantIds = command.ClothingVariantIds.Distinct().ToList();
        await using var transaction = await _dbContext.Database.BeginTransactionAsync(ct);
        await _stockLedger.LockVariantsAsync(variantIds, ct);
        if (await OrderOfRequestAsync(command, ct) is { } providedMeanwhile)
            return Result<int>.Success(providedMeanwhile);

        var variants = await VariantsAsync(variantIds, ct);
        var providable = ProvidableCheck(command, variants);
        if (!providable.IsSuccess)
            return Result<int>.Carrying(providable);

        var levels = await _stockLedger.LevelsAsync(variantIds, ct);
        if (
            command
                .ClothingVariantIds.GroupBy(id => id)
                .Any(units => units.Count() > levels[units.Key].Free)
        )
            return Result<int>.Conflict(ClothingMessages.NotEnoughFree);

        var order = NewProvidedOrder(command, variants, _timeProvider.GetUtcNow());
        var paid = PaidCheck(command.PaidCents, order);
        if (!paid.IsSuccess)
            return Result<int>.Carrying(paid);

        _dbContext.ClothingOrders.Add(order);
        HandOver([.. order.Lines], command.ByPersonId, LoanVariantIdsOf(variants.Values));
        await _dbContext.SaveChangesAsync(ct);
        await transaction.CommitAsync(ct);
        return Result<int>.Success(order.Id);
    }

    private void HandOver(
        IReadOnlyList<ClothingOrderLine> lines,
        int? byPersonId,
        IReadOnlySet<int> loanVariantIds
    )
    {
        var now = _timeProvider.GetUtcNow();
        foreach (var line in lines)
        {
            _stockLedger.BookHandOut(line, byPersonId, now);
            if (loanVariantIds.Contains(line.ClothingVariantId))
                _dbContext.ClothingLoans.Add(LoanOf(line, byPersonId, now));
        }
    }

    [Pure]
    private static HashSet<int> LoanVariantIdsOf(IEnumerable<ClothingVariant> variants) =>
        [
            .. variants
                .Where(variant => variant.Article!.Kind == ClothingArticleKind.Loan)
                .Select(variant => variant.Id),
        ];

    [Pure]
    private static ClothingLoan LoanOf(
        ClothingOrderLine line,
        int? byPersonId,
        DateTimeOffset now
    ) =>
        new()
        {
            PersonId = line.Order!.PersonId,
            ClothingVariantId = line.ClothingVariantId,
            OrderLine = line,
            SinceOn = ClubClock.DayOf(now),
            RecordedByPersonId = byPersonId,
        };

    [Pure]
    private static Result ProvidableCheck(
        ClothingProvisionCommand command,
        IReadOnlyDictionary<int, ClothingVariant> variants
    )
    {
        return command.ClothingVariantIds.All(variants.ContainsKey)
            ? Result.Success()
            : Result.NotFound(ClothingMessages.UnknownHandOutVariant);
    }

    [Pure]
    private static ClothingOrder NewProvidedOrder(
        ClothingProvisionCommand command,
        IReadOnlyDictionary<int, ClothingVariant> variants,
        DateTimeOffset now
    )
    {
        var order = new ClothingOrder
        {
            PersonId = command.PersonId,
            PlacedByPersonId = command.ByPersonId,
            PlacedAt = now,
            RequestKey = command.RequestKey,
        };
        foreach (var variantId in command.ClothingVariantIds)
        {
            var line = new ClothingOrderLine
            {
                Order = order,
                ClothingVariantId = variantId,
                UnitPriceCents = PriceOf(variants[variantId]),
                State = ClothingOrderLineState.Open,
            };
            ClothingStockLedger.Reserve(line, now);
            order.Lines.Add(line);
        }
        if (command.PaidCents is > 0)
            order.Payments.Add(
                new ClothingPayment
                {
                    RequestKey = command.RequestKey,
                    AmountCents = command.PaidCents.Value,
                    BookedAt = now,
                    BookedByPersonId = command.ByPersonId,
                }
            );
        return order;
    }

    [Pure]
    private static Result PaidCheck(int? paidCents, ClothingOrder order)
    {
        var totalCents = ClothingOrderMoney.TotalOf(
            order.Lines.Select(line => (line.State, line.UnitPriceCents + line.PrintPriceCents))
        );
        return paidCents > totalCents
            ? Result.Conflict(ClothingMessages.PaymentAboveOwed(totalCents))
            : Result.Success();
    }
}
