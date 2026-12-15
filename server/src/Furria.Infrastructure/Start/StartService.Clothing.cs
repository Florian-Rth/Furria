using System.Diagnostics.Contracts;
using Furria.Application.Start;
using Furria.Core.Clothing;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.Start;

public sealed partial class StartService
{
    private async Task<StartClothingSummary> ClothingOfAsync(int personId, CancellationToken ct)
    {
        var orders = await _dbContext
            .ClothingOrders.AsNoTracking()
            .Where(order => order.PersonId == personId)
            .Where(order => order.Lines.Any(line => line.State == ClothingOrderLineState.Open))
            .OrderBy(order => order.PlacedAt)
            .ThenBy(order => order.Id)
            .Select(order => new OpenOrderRow(
                order.Id,
                order.PlacedAt,
                order
                    .Lines.Select(line => new ClothingOrderLineFacts(
                        line.State,
                        line.HoldsUnit,
                        line.ClothingDesignId != null && line.PrintedAt == null
                    ))
                    .ToList(),
                order
                    .Lines.Where(line => line.State != ClothingOrderLineState.Cancelled)
                    .Sum(line => line.UnitPriceCents + line.PrintPriceCents),
                order
                    .Payments.Where(payment => payment.UndoneAt == null)
                    .Sum(payment => payment.AmountCents)
            ))
            .ToListAsync(ct);

        return new()
        {
            ReadyOrders = [.. orders.Select(ReadyOrderOf).OfType<StartClothingOrderSummary>()],
            OpenOrderCount = orders.Count,
            OpenLoanCount = await _dbContext.ClothingLoans.CountAsync(
                loan => loan.PersonId == personId && loan.EndedOn == null,
                ct
            ),
        };
    }

    [Pure]
    private static StartClothingOrderSummary? ReadyOrderOf(OpenOrderRow order)
    {
        var readyLineCount = order.Lines.Count(LineReadiness.IsReady);

        return readyLineCount == 0
            ? null
            : new()
            {
                ClothingOrderId = order.ClothingOrderId,
                PlacedAt = order.PlacedAt,
                Status = ClothingOrderStatuses.Of(order.Lines),
                ReadyLineCount = readyLineCount,
                OwedCents = ClothingOrderMoney.OwedOf(order.TotalCents, order.PaidCents),
            };
    }

    private sealed record OpenOrderRow(
        int ClothingOrderId,
        DateTimeOffset PlacedAt,
        List<ClothingOrderLineFacts> Lines,
        int TotalCents,
        int PaidCents
    );
}
