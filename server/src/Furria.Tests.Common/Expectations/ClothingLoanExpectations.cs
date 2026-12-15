using Furria.Core.Clothing;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace Furria.Tests.Common.Expectations;

public sealed class ClothingLoanExpectations
{
    private readonly Expected _expected;
    private readonly int _clothingLoanId;

    internal ClothingLoanExpectations(Expected expected, int clothingLoanId)
    {
        _expected = expected;
        _clothingLoanId = clothingLoanId;
    }

    public Expected ToBeEndedBy(int? personId, ClothingLoanEnding ending, DateOnly endedOn) =>
        _expected.Enqueue(
            async (dbContext, ct) =>
            {
                var loan = await dbContext
                    .ClothingLoans.AsNoTracking()
                    .SingleAsync(row => row.Id == _clothingLoanId, ct);
                Assert.Equal(
                    ((ClothingLoanEnding?)ending, (DateOnly?)endedOn, personId),
                    (loan.Ending, loan.EndedOn, loan.EndedByPersonId)
                );
            }
        );

    public Expected ToStayOpen() =>
        _expected.Enqueue(
            async (dbContext, ct) =>
            {
                var loan = await dbContext
                    .ClothingLoans.AsNoTracking()
                    .SingleAsync(row => row.Id == _clothingLoanId, ct);
                Assert.Equal(
                    ((ClothingLoanEnding?)null, (DateOnly?)null),
                    (loan.Ending, loan.EndedOn)
                );
            }
        );
}
