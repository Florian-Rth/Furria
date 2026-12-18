using Furria.Application.Clothing;
using Furria.Application.Results;
using Furria.Core.Clothing;
using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.Clothing;

public sealed class ClothingPaymentService
{
    private readonly AppDbContext _dbContext;
    private readonly TimeProvider _timeProvider;

    public ClothingPaymentService(AppDbContext dbContext, TimeProvider timeProvider)
    {
        _dbContext = dbContext;
        _timeProvider = timeProvider;
    }

    public async Task<Result<int>> BookAsync(ClothingPaymentCommand command, CancellationToken ct)
    {
        await using var transaction = await _dbContext.Database.BeginTransactionAsync(ct);
        var owed = await LockedOwedCentsAsync(command.ClothingOrderId, ct);
        if (owed is null)
            return Result<int>.NotFound(ClothingMessages.UnknownOrder);
        if (await PaymentOfRequestAsync(command, ct) is { } bookedBefore)
            return Result<int>.Success(bookedBefore);
        if (owed == 0)
            return Result<int>.Conflict(ClothingMessages.NothingOwed);
        if (command.AmountCents > owed)
            return Result<int>.Conflict(ClothingMessages.PaymentAboveOwed(owed.Value));

        var payment = new ClothingPayment
        {
            ClothingOrderId = command.ClothingOrderId,
            RequestKey = command.RequestKey,
            AmountCents = command.AmountCents,
            BookedAt = _timeProvider.GetUtcNow(),
            BookedByPersonId = command.BookedByPersonId,
        };
        _dbContext.ClothingPayments.Add(payment);
        await _dbContext.SaveChangesAsync(ct);
        await transaction.CommitAsync(ct);
        return Result<int>.Success(payment.Id);
    }

    public async Task<Result> UndoAsync(
        int clothingPaymentId,
        int? undoneByPersonId,
        CancellationToken ct
    )
    {
        if (
            !await _dbContext.ClothingPayments.AnyAsync(
                payment => payment.Id == clothingPaymentId,
                ct
            )
        )
            return Result.NotFound(ClothingMessages.UnknownPayment);

        var undone = await _dbContext
            .ClothingPayments.Where(payment =>
                payment.Id == clothingPaymentId && payment.UndoneAt == null
            )
            .ExecuteUpdateAsync(
                row =>
                    row.SetProperty(payment => payment.UndoneAt, _timeProvider.GetUtcNow())
                        .SetProperty(payment => payment.UndoneByPersonId, undoneByPersonId),
                ct
            );
        return undone == 0 ? Result.Conflict(ClothingMessages.PaymentUndone) : Result.Success();
    }

    private Task<int?> PaymentOfRequestAsync(
        ClothingPaymentCommand command,
        CancellationToken ct
    ) =>
        _dbContext
            .ClothingPayments.Where(payment =>
                payment.ClothingOrderId == command.ClothingOrderId
                && payment.RequestKey == command.RequestKey
            )
            .Select(payment => (int?)payment.Id)
            .SingleOrDefaultAsync(ct);

    private async Task<int?> LockedOwedCentsAsync(int clothingOrderId, CancellationToken ct)
    {
        var locked = await _dbContext
            .Database.SqlQuery<int>(
                $"SELECT id AS \"Value\" FROM clothing_order WHERE id = {clothingOrderId} FOR UPDATE"
            )
            .ToListAsync(ct);
        if (locked.Count == 0)
            return null;

        var lines = await _dbContext
            .ClothingOrderLines.Where(line => line.ClothingOrderId == clothingOrderId)
            .Select(line => new
            {
                line.State,
                PriceCents = line.UnitPriceCents + line.PrintPriceCents,
            })
            .ToListAsync(ct);
        var payments = await _dbContext
            .ClothingPayments.Where(payment => payment.ClothingOrderId == clothingOrderId)
            .Select(payment => new { payment.AmountCents, payment.UndoneAt })
            .ToListAsync(ct);
        return ClothingOrderMoney.OwedOf(
            ClothingOrderMoney.TotalOf(lines.Select(line => (line.State, line.PriceCents))),
            ClothingOrderMoney.PaidOf(
                payments.Select(payment => (payment.AmountCents, payment.UndoneAt))
            )
        );
    }
}
