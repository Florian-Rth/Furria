using System.Diagnostics.Contracts;
using Furria.Core.Clothing;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.Clothing;

public sealed partial class ClothingOrderService
{
    public Task ReleaseOpenLinesOfAsync(int personId, int? byPersonId, CancellationToken ct) =>
        CancelOpenLinesOfAsync(personId, byPersonId, ReleasedLineIdsOf, ct);

    public Task CancelEveryOpenLineOfAsync(int personId, int? byPersonId, CancellationToken ct) =>
        CancelOpenLinesOfAsync(personId, byPersonId, OpenLineIdsOf, ct);

    private async Task CancelOpenLinesOfAsync(
        int personId,
        int? byPersonId,
        Func<ClothingOrder, IReadOnlySet<int>> cancelledLineIdsOf,
        CancellationToken ct
    )
    {
        var targets = await OpenOrdersOf(personId)
            .SelectMany(order =>
                order
                    .Lines.Where(line => line.State == ClothingOrderLineState.Open)
                    .Select(line => new { line.ClothingVariantId, line.ClothingOrderId })
            )
            .ToListAsync(ct);
        if (targets.Count == 0)
            return;

        await _stockLedger.LockVariantsAsync(
            targets.Select(target => target.ClothingVariantId),
            ct
        );
        foreach (var orderId in targets.Select(target => target.ClothingOrderId).Distinct().Order())
            await _stockLedger.LockOrderAsync(orderId, ct);

        var orders = await OpenOrdersOf(personId)
            .Include(order => order.Lines)
            .Include(order => order.Payments)
            .ToListAsync(ct);
        var now = _timeProvider.GetUtcNow();
        var freedVariantIds = orders
            .SelectMany(order => CancelLines(order, cancelledLineIdsOf(order), byPersonId, now))
            .Distinct()
            .Order()
            .ToList();
        await _dbContext.SaveChangesAsync(ct);
        foreach (var variantId in freedVariantIds)
            await _stockLedger.AllocateAsync(variantId, ct);
    }

    [Pure]
    private static IReadOnlySet<int> ReleasedLineIdsOf(ClothingOrder order) =>
        ClothingLineRelease.ReleasedLineIdsOf(
            [
                .. order.Lines.Select(line => new ClothingReleaseLine(
                    line.Id,
                    line.State,
                    line.UnitPriceCents + line.PrintPriceCents
                )),
            ],
            ClothingOrderMoney.PaidOf(
                order.Payments.Select(payment => (payment.AmountCents, payment.UndoneAt))
            )
        );

    [Pure]
    private static IReadOnlySet<int> OpenLineIdsOf(ClothingOrder order) =>
        order
            .Lines.Where(line => line.State == ClothingOrderLineState.Open)
            .Select(line => line.Id)
            .ToHashSet();

    private IQueryable<ClothingOrder> OpenOrdersOf(int personId) =>
        _dbContext.ClothingOrders.Where(order =>
            order.PersonId == personId
            && order.Lines.Any(line => line.State == ClothingOrderLineState.Open)
        );

    private List<int> CancelLines(
        ClothingOrder order,
        IReadOnlySet<int> cancelledLineIds,
        int? byPersonId,
        DateTimeOffset now
    )
    {
        var freedVariantIds = new List<int>();
        foreach (var line in order.Lines.Where(line => cancelledLineIds.Contains(line.Id)))
        {
            if (CancelLine(line, byPersonId, now))
                freedVariantIds.Add(line.ClothingVariantId);
        }
        return freedVariantIds;
    }
}
