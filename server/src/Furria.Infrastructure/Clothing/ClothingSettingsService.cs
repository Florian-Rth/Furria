using Furria.Core.Clothing;
using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.Clothing;

public sealed class ClothingSettingsService
{
    private readonly AppDbContext _dbContext;

    public ClothingSettingsService(AppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<int> PrintRateCentsPerCmAsync(CancellationToken ct) =>
        await _dbContext
            .ClothingSettings.AsNoTracking()
            .Where(settings => settings.Id == ClothingSettings.TheOnlyId)
            .Select(settings => (int?)settings.PrintRateCentsPerCm)
            .SingleOrDefaultAsync(ct)
        ?? 0;

    public async Task SetPrintRateCentsPerCmAsync(int printRateCentsPerCm, CancellationToken ct) =>
        await _dbContext.Database.ExecuteSqlAsync(
            $"""
            INSERT INTO clothing_settings (id, print_rate_cents_per_cm)
            VALUES ({ClothingSettings.TheOnlyId}, {printRateCentsPerCm})
            ON CONFLICT (id) DO UPDATE
            SET print_rate_cents_per_cm = EXCLUDED.print_rate_cents_per_cm, updated_at = now()
            """,
            ct
        );
}
