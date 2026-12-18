using System.Linq.Expressions;
using Furria.Core.Clothing;
using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.Clothing;

internal static class RetiredFoils
{
    internal static Expression<Func<PlotFoil, bool>> IsReferenced(AppDbContext dbContext) =>
        foil =>
            dbContext.PrintTemplateSlots.Any(slot => slot.PlotFoilId == foil.Id)
            || dbContext.ClothingDesignFoils.Any(link => link.PlotFoilId == foil.Id);

    internal static async Task DeleteUnreferencedAsync(
        AppDbContext dbContext,
        IReadOnlyCollection<int> plotFoilIds,
        CancellationToken ct
    )
    {
        if (plotFoilIds.Count == 0)
            return;

        await dbContext
            .PlotFoils.Where(foil => plotFoilIds.Contains(foil.Id) && foil.RetiredAt != null)
            .Where(foil =>
                !dbContext.PrintTemplateSlots.Any(slot => slot.PlotFoilId == foil.Id)
                && !dbContext.ClothingDesignFoils.Any(link => link.PlotFoilId == foil.Id)
            )
            .ExecuteDeleteAsync(ct);
    }
}
