using System.Linq.Expressions;
using Furria.Application.Clothing;
using Furria.Application.Results;
using Furria.Core.Clothing;
using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.Clothing;

public sealed class PrintAreaService
{
    internal static readonly Expression<Func<PrintArea, PrintAreaSummary>> SummaryOf =
        area => new PrintAreaSummary
        {
            PrintAreaId = area.Id,
            Name = area.Name,
            Side = area.Side,
            Placement = area.Placement,
            RectLeft = area.RectLeft,
            RectTop = area.RectTop,
            RectWidth = area.RectWidth,
            RectHeight = area.RectHeight,
            MaxWidthMm = area.MaxWidthMm,
            MaxHeightMm = area.MaxHeightMm,
        };

    private readonly AppDbContext _dbContext;

    public PrintAreaService(AppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    internal static async Task<List<PrintAreaSummary>> AreasOfAsync(
        AppDbContext dbContext,
        int clothingArticleId,
        CancellationToken ct
    ) =>
        await dbContext
            .PrintAreas.AsNoTracking()
            .Where(area => area.ClothingArticleId == clothingArticleId)
            .OrderBy(area => area.SortOrder)
            .ThenBy(area => area.Id)
            .Select(SummaryOf)
            .ToListAsync(ct);

    public async Task<Result> ReplaceAsync(PrintAreasCommand command, CancellationToken ct)
    {
        await using var transaction = await _dbContext.Database.BeginTransactionAsync(ct);
        var article = await _dbContext
            .ClothingArticles.FromSql(
                $"SELECT * FROM clothing_article WHERE id = {command.ClothingArticleId} FOR UPDATE"
            )
            .AsNoTracking()
            .Select(row => new { row.ArchivedAt, row.IsPersonalisable })
            .SingleOrDefaultAsync(ct);
        if (article is null)
            return Result.NotFound(ClothingMessages.UnknownArticle);
        if (article.ArchivedAt is not null)
            return Result.Conflict(ClothingMessages.ArchivedArticle);
        if (!article.IsPersonalisable)
            return Result.Conflict(PrintMessages.NotPersonalisable);

        var existing = await _dbContext
            .PrintAreas.Where(area => area.ClothingArticleId == command.ClothingArticleId)
            .ToListAsync(ct);
        var kept = command.Areas.Select(area => area.Placement).ToHashSet();
        _dbContext.PrintAreas.RemoveRange(existing.Where(area => !kept.Contains(area.Placement)));
        for (var index = 0; index < command.Areas.Count; index++)
            Place(command.ClothingArticleId, command.Areas[index], index + 1, existing);

        await _dbContext.SaveChangesAsync(ct);
        await transaction.CommitAsync(ct);
        return Result.Success();
    }

    private void Place(
        int clothingArticleId,
        PrintAreaSettings settings,
        int sortOrder,
        IReadOnlyList<PrintArea> existing
    )
    {
        var area =
            existing.SingleOrDefault(row => row.Placement == settings.Placement)
            ?? _dbContext
                .PrintAreas.Add(
                    new PrintArea
                    {
                        ClothingArticleId = clothingArticleId,
                        Placement = settings.Placement,
                    }
                )
                .Entity;

        area.Name = settings.Name;
        area.Side = settings.Side;
        area.RectLeft = settings.RectLeft;
        area.RectTop = settings.RectTop;
        area.RectWidth = settings.RectWidth;
        area.RectHeight = settings.RectHeight;
        area.MaxWidthMm = settings.MaxWidthMm;
        area.MaxHeightMm = settings.MaxHeightMm;
        area.SortOrder = sortOrder;
    }
}
