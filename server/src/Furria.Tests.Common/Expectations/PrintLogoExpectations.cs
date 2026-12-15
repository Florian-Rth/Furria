using Furria.Core.Clothing;
using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace Furria.Tests.Common.Expectations;

public sealed class PrintLogoExpectations
{
    private readonly Expected _expected;
    private readonly int _printLogoId;

    internal PrintLogoExpectations(Expected expected, int printLogoId)
    {
        _expected = expected;
        _printLogoId = printLogoId;
    }

    public Expected ToBeKeptAs(
        string name,
        PrintLogoKind kind,
        int? ownerGroupId,
        int? ownerPersonId,
        int? createdByPersonId
    ) =>
        _expected.Enqueue(
            async (dbContext, ct) =>
            {
                var logo = await SingleAsync(dbContext, ct);
                Assert.Equal(
                    (name, kind, ownerGroupId, ownerPersonId, createdByPersonId),
                    (
                        logo.Name,
                        logo.Kind,
                        logo.OwnerGroupId,
                        logo.OwnerPersonId,
                        logo.CreatedByPersonId
                    )
                );
            }
        );

    public Expected ToCarrySvgWithout(params string[] fragments) =>
        _expected.Enqueue(
            async (dbContext, ct) =>
            {
                var markup = (await SingleAsync(dbContext, ct)).SvgMarkup;
                Assert.NotNull(markup);
                Assert.All(
                    fragments,
                    fragment => Assert.DoesNotContain(fragment, markup, StringComparison.Ordinal)
                );
            }
        );

    public Expected ToShowImage(int mediaItemId) =>
        _expected.Enqueue(
            async (dbContext, ct) =>
                Assert.Equal(mediaItemId, (await SingleAsync(dbContext, ct)).ImageId)
        );

    public Expected ToBeHiddenAt(DateTimeOffset hiddenAt) =>
        _expected.Enqueue(
            async (dbContext, ct) =>
                Assert.Equal(hiddenAt, (await SingleAsync(dbContext, ct)).HiddenAt)
        );

    public Expected ToBeShown() =>
        _expected.Enqueue(
            async (dbContext, ct) => Assert.Null((await SingleAsync(dbContext, ct)).HiddenAt)
        );

    public Expected ToNotExist() =>
        _expected.Enqueue(
            async (dbContext, ct) =>
                Assert.False(
                    await dbContext
                        .PrintLogos.AsNoTracking()
                        .AnyAsync(row => row.Id == _printLogoId, ct)
                )
        );

    private Task<PrintLogo> SingleAsync(AppDbContext dbContext, CancellationToken ct) =>
        dbContext.PrintLogos.AsNoTracking().SingleAsync(row => row.Id == _printLogoId, ct);
}
