using Furria.Application.Management;
using Furria.Core.Clothing;
using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.Clothing;

public sealed class ClothingDesk
{
    private readonly AppDbContext _dbContext;
    private readonly ClothingLoanService _loanService;

    public ClothingDesk(AppDbContext dbContext, ClothingLoanService loanService)
    {
        _dbContext = dbContext;
        _loanService = loanService;
    }

    public Task<int> ToHandOutCountAsync(CancellationToken ct) =>
        _dbContext.ClothingOrderLines.CountAsync(LineReadiness.ReadyLine, ct);

    public Task<int> LoansToTakeBackCountAsync(CancellationToken ct) =>
        _loanService.ToTakeBackCountAsync(ct);

    public async Task<ManageHubClothing> SummaryAsync(CancellationToken ct) =>
        new()
        {
            ToHandOutCount = await ToHandOutCountAsync(ct),
            WaitingCount = await _dbContext.ClothingOrderLines.CountAsync(
                ClothingOrderFilters.IsWaitingLine,
                ct
            ),
            InBatchCount = await _dbContext.ClothingOrderLines.CountAsync(
                line =>
                    line.State == ClothingOrderLineState.Open
                    && line.Supply == ClothingSupply.Batch,
                ct
            ),
            OpenOrderCount = await _dbContext.ClothingOrders.CountAsync(
                ClothingOrderFilters.IsOpen,
                ct
            ),
            OwedCents = await OwedCentsAsync(ct),
            LoansToTakeBackCount = await LoansToTakeBackCountAsync(ct),
        };

    private Task<int> OwedCentsAsync(CancellationToken ct) =>
        _dbContext
            .ClothingOrders.Select(order => new
            {
                TotalCents = order
                    .Lines.Where(line => line.State != ClothingOrderLineState.Cancelled)
                    .Sum(line => line.UnitPriceCents + line.PrintPriceCents),
                PaidCents = order
                    .Payments.Where(payment => payment.UndoneAt == null)
                    .Sum(payment => payment.AmountCents),
            })
            .Where(balance => balance.TotalCents > balance.PaidCents)
            .SumAsync(balance => balance.TotalCents - balance.PaidCents, ct);
}
