using Furria.Application.Clothing;
using Furria.Application.Results;
using Furria.Core.Clothing;
using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.Clothing;

public sealed class PlotFoilService
{
    private readonly AppDbContext _dbContext;
    private readonly TimeProvider _timeProvider;

    public PlotFoilService(AppDbContext dbContext, TimeProvider timeProvider)
    {
        _dbContext = dbContext;
        _timeProvider = timeProvider;
    }

    public async Task<IReadOnlyList<PlotFoilSummary>> FoilsAsync(CancellationToken ct) =>
        await _dbContext
            .PlotFoils.AsNoTracking()
            .Where(foil =>
                foil.RetiredAt == null
                || _dbContext.PrintTemplateSlots.Any(slot => slot.PlotFoilId == foil.Id)
            )
            .OrderBy(foil => foil.SortOrder)
            .ThenBy(foil => foil.Id)
            .Select(foil => new PlotFoilSummary
            {
                PlotFoilId = foil.Id,
                Name = foil.Name,
                ColourHex = foil.ColourHex,
                Material = foil.Material,
                IsInStock = foil.IsInStock,
                SortOrder = foil.SortOrder,
                IsUsedByTemplates = _dbContext.PrintTemplateSlots.Any(slot =>
                    slot.PlotFoilId == foil.Id
                ),
                IsRetired = foil.RetiredAt != null,
            })
            .ToListAsync(ct);

    public async Task<int> CreateAsync(PlotFoilSettings settings, CancellationToken ct)
    {
        var foil = new PlotFoil();
        Apply(foil, settings);
        _dbContext.PlotFoils.Add(foil);
        await _dbContext.SaveChangesAsync(ct);
        return foil.Id;
    }

    public async Task<Result> UpdateAsync(PlotFoilUpdateCommand command, CancellationToken ct)
    {
        var foil = await LiveFoilAsync(command.PlotFoilId, ct);
        if (foil is null)
            return Result.NotFound(PrintMessages.UnknownFoil);

        Apply(foil, command.Settings);
        await _dbContext.SaveChangesAsync(ct);
        return Result.Success();
    }

    public async Task<Result> RemoveAsync(int plotFoilId, CancellationToken ct)
    {
        await using var transaction = await _dbContext.Database.BeginTransactionAsync(ct);
        var foil = await _dbContext
            .PlotFoils.FromSql(
                $"SELECT * FROM plot_foil WHERE id = {plotFoilId} AND retired_at IS NULL FOR UPDATE"
            )
            .SingleOrDefaultAsync(ct);
        if (foil is null)
            return Result.NotFound(PrintMessages.UnknownFoil);

        if (await _dbContext.PrintTemplateSlots.AnyAsync(slot => slot.PlotFoilId == foil.Id, ct))
            Retire(foil);
        else
            _dbContext.PlotFoils.Remove(foil);

        await _dbContext.SaveChangesAsync(ct);
        await transaction.CommitAsync(ct);
        return Result.Success();
    }

    public async Task<Result> RestoreAsync(int plotFoilId, CancellationToken ct)
    {
        var foil = await _dbContext.PlotFoils.SingleOrDefaultAsync(
            foil => foil.Id == plotFoilId && foil.RetiredAt != null,
            ct
        );
        if (foil is null)
            return Result.NotFound(PrintMessages.UnknownFoil);

        foil.RetiredAt = null;
        await _dbContext.SaveChangesAsync(ct);
        return Result.Success();
    }

    private void Retire(PlotFoil foil)
    {
        foil.RetiredAt = _timeProvider.GetUtcNow();
        foil.IsInStock = false;
    }

    private Task<PlotFoil?> LiveFoilAsync(int plotFoilId, CancellationToken ct) =>
        _dbContext.PlotFoils.SingleOrDefaultAsync(
            foil => foil.Id == plotFoilId && foil.RetiredAt == null,
            ct
        );

    private static void Apply(PlotFoil foil, PlotFoilSettings settings)
    {
        foil.Name = settings.Name;
        foil.ColourHex = settings.ColourHex;
        foil.Material = settings.Material;
        foil.IsInStock = settings.IsInStock;
        foil.SortOrder = settings.SortOrder;
    }
}
