using Furria.Core.Clothing;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace Furria.Tests.Common.Expectations;

public sealed class PrintAreaSetExpectations
{
    private readonly Expected _expected;
    private readonly int _clothingArticleId;

    internal PrintAreaSetExpectations(Expected expected, int clothingArticleId)
    {
        _expected = expected;
        _clothingArticleId = clothingArticleId;
    }

    public Expected ToBe(
        params (
            string Name,
            PrintSide Side,
            PrintPlacement Placement,
            double Left,
            double Top,
            double Width,
            double Height,
            int MaxWidthMm,
            int MaxHeightMm
        )[] areas
    ) =>
        _expected.Enqueue(
            async (dbContext, ct) =>
            {
                var stored = await dbContext
                    .PrintAreas.AsNoTracking()
                    .Where(area => area.ClothingArticleId == _clothingArticleId)
                    .OrderBy(area => area.SortOrder)
                    .ToListAsync(ct);
                Assert.Equal(
                    areas,
                    stored.Select(area =>
                        (
                            area.Name,
                            area.Side,
                            area.Placement,
                            area.RectLeft,
                            area.RectTop,
                            area.RectWidth,
                            area.RectHeight,
                            area.MaxWidthMm,
                            area.MaxHeightMm
                        )
                    )
                );
            }
        );

    public Expected ToKeepAreaAt(PrintPlacement placement, int printAreaId) =>
        _expected.Enqueue(
            async (dbContext, ct) =>
                Assert.Equal(
                    printAreaId,
                    await dbContext
                        .PrintAreas.AsNoTracking()
                        .Where(area =>
                            area.ClothingArticleId == _clothingArticleId
                            && area.Placement == placement
                        )
                        .Select(area => area.Id)
                        .SingleAsync(ct)
                )
        );

    public Expected ToBeEmpty() =>
        _expected.Enqueue(
            async (dbContext, ct) =>
                Assert.False(
                    await dbContext
                        .PrintAreas.AsNoTracking()
                        .AnyAsync(area => area.ClothingArticleId == _clothingArticleId, ct)
                )
        );
}
