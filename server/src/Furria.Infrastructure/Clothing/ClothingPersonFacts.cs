using System.Diagnostics.Contracts;
using Furria.Application.Registry;
using Furria.Core.Clothing;
using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.Clothing;

public sealed class ClothingPersonFacts
{
    private readonly AppDbContext _dbContext;

    public ClothingPersonFacts(AppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<PersonClothing> OfAsync(int personId, CancellationToken ct) =>
        new()
        {
            OpenLoans = await OpenLoansOfAsync(personId, ct),
            OpenLines = await OpenLinesOfAsync(personId, ct),
        };

    private async Task<IReadOnlyList<PersonClothingLoan>> OpenLoansOfAsync(
        int personId,
        CancellationToken ct
    ) =>
        await _dbContext
            .ClothingLoans.AsNoTracking()
            .Where(loan => loan.PersonId == personId && loan.EndedOn == null)
            .OrderBy(loan => loan.SinceOn)
            .ThenBy(loan => loan.Id)
            .Select(loan => new PersonClothingLoan
            {
                ClothingLoanId = loan.Id,
                ArticleName = loan.Variant!.Article!.Name,
                ColourName = loan.Variant.ColourName,
                Size = loan.Variant.Size,
                SinceOn = loan.SinceOn,
            })
            .ToListAsync(ct);

    private async Task<IReadOnlyList<PersonClothingLine>> OpenLinesOfAsync(
        int personId,
        CancellationToken ct
    )
    {
        var orders = await _dbContext
            .ClothingOrders.AsNoTracking()
            .Where(order =>
                order.PersonId == personId
                && order.Lines.Any(line => line.State == ClothingOrderLineState.Open)
            )
            .OrderBy(order => order.PlacedAt)
            .ThenBy(order => order.Id)
            .Select(order => new OrderRow(
                order
                    .Lines.OrderBy(line => line.Id)
                    .Select(line => new LineRow(
                        line.Id,
                        line.Variant!.Article!.Name,
                        line.Variant.ColourName,
                        line.Variant.Size,
                        line.State,
                        line.UnitPriceCents + line.PrintPriceCents
                    ))
                    .ToList(),
                order
                    .Payments.Where(payment => payment.UndoneAt == null)
                    .Sum(payment => payment.AmountCents)
            ))
            .ToListAsync(ct);

        return [.. orders.SelectMany(OpenLinesOf)];
    }

    [Pure]
    private static IEnumerable<PersonClothingLine> OpenLinesOf(OrderRow order)
    {
        var released = ClothingLineRelease.ReleasedLineIdsOf(
            [
                .. order.Lines.Select(line => new ClothingReleaseLine(
                    line.ClothingOrderLineId,
                    line.State,
                    line.PriceCents
                )),
            ],
            order.PaidCents
        );

        return order
            .Lines.Where(line => line.State == ClothingOrderLineState.Open)
            .Select(line => new PersonClothingLine
            {
                ClothingOrderLineId = line.ClothingOrderLineId,
                ArticleName = line.ArticleName,
                ColourName = line.ColourName,
                Size = line.Size,
                IsCancelledOnArchive = released.Contains(line.ClothingOrderLineId),
            });
    }

    private sealed record OrderRow(List<LineRow> Lines, int PaidCents);

    private sealed record LineRow(
        int ClothingOrderLineId,
        string ArticleName,
        string ColourName,
        string Size,
        ClothingOrderLineState State,
        int PriceCents
    );
}
