using Furria.Core.Clothing;
using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace Furria.Tests.Common.Expectations;

public sealed class PlotFoilExpectations
{
    private readonly Expected _expected;
    private readonly int _plotFoilId;

    internal PlotFoilExpectations(Expected expected, int plotFoilId)
    {
        _expected = expected;
        _plotFoilId = plotFoilId;
    }

    public Expected ToRead(
        string name,
        string colourHex,
        PlotFoilMaterial material,
        bool isInStock,
        int sortOrder
    ) =>
        _expected.Enqueue(
            async (dbContext, ct) =>
            {
                var foil = await SingleAsync(dbContext, ct);
                Assert.Equal(
                    (name, colourHex, material, isInStock, sortOrder),
                    (foil.Name, foil.ColourHex, foil.Material, foil.IsInStock, foil.SortOrder)
                );
            }
        );

    public Expected ToBeRetiredAt(DateTimeOffset retiredAt) =>
        _expected.Enqueue(
            async (dbContext, ct) =>
            {
                var foil = await SingleAsync(dbContext, ct);
                Assert.Equal(retiredAt, foil.RetiredAt);
                Assert.False(foil.IsInStock);
            }
        );

    public Expected ToBeLiveAndOutOfStock() =>
        _expected.Enqueue(
            async (dbContext, ct) =>
            {
                var foil = await SingleAsync(dbContext, ct);
                Assert.Null(foil.RetiredAt);
                Assert.False(foil.IsInStock);
            }
        );

    public Expected ToNotExist() =>
        _expected.Enqueue(
            async (dbContext, ct) =>
                Assert.False(
                    await dbContext
                        .PlotFoils.AsNoTracking()
                        .AnyAsync(row => row.Id == _plotFoilId, ct)
                )
        );

    private Task<PlotFoil> SingleAsync(AppDbContext dbContext, CancellationToken ct) =>
        dbContext.PlotFoils.AsNoTracking().SingleAsync(row => row.Id == _plotFoilId, ct);
}
