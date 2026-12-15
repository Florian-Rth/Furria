using System.Diagnostics.Contracts;
using System.Linq.Expressions;
using Furria.Application.Clothing;
using Furria.Application.Results;
using Furria.Core.Clothing;
using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.Clothing;

public sealed class PrintTemplateService
{
    internal static readonly Expression<Func<PrintTemplate, PrintTemplateSummary>> SummaryOf =
        template => new PrintTemplateSummary
        {
            PrintTemplateId = template.Id,
            Name = template.Name,
            SortOrder = template.SortOrder,
            IsActive = template.IsActive,
            Slots = template
                .Slots.OrderBy(slot => slot.SortOrder)
                .Select(slot => new PrintTemplateSlotSummary
                {
                    Placement = slot.Placement,
                    Element = slot.Element,
                    MaxChars = slot.MaxChars,
                    FontKey = slot.FontKey,
                    TextHeightMm = slot.TextHeightMm,
                    PlotFoilId = slot.PlotFoilId,
                })
                .ToList(),
        };

    private readonly AppDbContext _dbContext;
    private readonly TimeProvider _timeProvider;

    public PrintTemplateService(AppDbContext dbContext, TimeProvider timeProvider)
    {
        _dbContext = dbContext;
        _timeProvider = timeProvider;
    }

    public async Task<IReadOnlyList<PrintTemplateSummary>> TemplatesAsync(CancellationToken ct) =>
        await _dbContext
            .PrintTemplates.AsNoTracking()
            .Where(template => template.RetiredAt == null)
            .OrderBy(template => template.SortOrder)
            .ThenBy(template => template.Id)
            .Select(SummaryOf)
            .ToListAsync(ct);

    public async Task<Result<int>> CreateAsync(PrintTemplateSettings settings, CancellationToken ct)
    {
        await using var transaction = await _dbContext.Database.BeginTransactionAsync(ct);
        var foils = await FoilsCheckAsync(settings.Slots, [], ct);
        if (!foils.IsSuccess)
            return Result<int>.Carrying(foils);

        var template = new PrintTemplate();
        Apply(template, settings);
        _dbContext.PrintTemplates.Add(template);
        await _dbContext.SaveChangesAsync(ct);
        await transaction.CommitAsync(ct);
        return Result<int>.Success(template.Id);
    }

    public async Task<Result> UpdateAsync(PrintTemplateUpdateCommand command, CancellationToken ct)
    {
        await using var transaction = await _dbContext.Database.BeginTransactionAsync(ct);
        var template = await LockedLiveTemplateAsync(command.PrintTemplateId, ct);
        if (template is null)
            return Result.NotFound(PrintMessages.UnknownTemplate);

        var heldFoilIds = template.Slots.Select(slot => slot.PlotFoilId).ToList();
        var foils = await FoilsCheckAsync(command.Settings.Slots, heldFoilIds, ct);
        if (!foils.IsSuccess)
            return foils;

        Apply(template, command.Settings);
        await _dbContext.SaveChangesAsync(ct);
        await RetiredFoils.DeleteUnreferencedAsync(_dbContext, heldFoilIds, ct);
        await transaction.CommitAsync(ct);
        return Result.Success();
    }

    public async Task<Result> DeleteAsync(int printTemplateId, CancellationToken ct)
    {
        await using var transaction = await _dbContext.Database.BeginTransactionAsync(ct);
        var template = await LockedLiveTemplateAsync(printTemplateId, ct);
        if (template is null)
            return Result.NotFound(PrintMessages.UnknownTemplate);

        var heldFoilIds = template.Slots.Select(slot => slot.PlotFoilId).ToList();
        if (
            await _dbContext.ClothingDesigns.AnyAsync(
                design => design.PrintTemplateId == printTemplateId,
                ct
            )
        )
        {
            template.RetiredAt = _timeProvider.GetUtcNow();
            template.IsActive = false;
            _dbContext.PrintTemplateSlots.RemoveRange(template.Slots);
        }
        else
            _dbContext.PrintTemplates.Remove(template);

        await _dbContext.SaveChangesAsync(ct);
        await RetiredFoils.DeleteUnreferencedAsync(_dbContext, heldFoilIds, ct);
        await transaction.CommitAsync(ct);
        return Result.Success();
    }

    private Task<PrintTemplate?> LockedLiveTemplateAsync(
        int printTemplateId,
        CancellationToken ct
    ) =>
        _dbContext
            .PrintTemplates.FromSql(
                $"SELECT * FROM print_template WHERE id = {printTemplateId} AND retired_at IS NULL FOR UPDATE"
            )
            .Include(row => row.Slots)
            .SingleOrDefaultAsync(ct);

    private async Task<Result> FoilsCheckAsync(
        IReadOnlyList<PrintTemplateSlotSettings> slots,
        IReadOnlyCollection<int> heldFoilIds,
        CancellationToken ct
    )
    {
        var wanted = slots.Select(slot => slot.PlotFoilId).Distinct().Order().ToArray();
        var foils = await _dbContext
            .PlotFoils.FromSql(
                $"SELECT * FROM plot_foil WHERE id = ANY({wanted}) ORDER BY id FOR SHARE"
            )
            .AsNoTracking()
            .Select(foil => new { foil.Id, IsRetired = foil.RetiredAt != null })
            .ToListAsync(ct);
        if (foils.Count != wanted.Length)
            return Result.NotFound(PrintMessages.UnknownTemplateFoil);

        return foils.Any(foil => foil.IsRetired && !heldFoilIds.Contains(foil.Id))
            ? Result.Conflict(PrintMessages.RetiredTemplateFoil)
            : Result.Success();
    }

    private void Apply(PrintTemplate template, PrintTemplateSettings settings)
    {
        template.Name = settings.Name;
        template.SortOrder = settings.SortOrder;
        template.IsActive = settings.IsActive;

        var kept = settings.Slots.Select(slot => slot.Placement).ToHashSet();
        _dbContext.PrintTemplateSlots.RemoveRange(
            template.Slots.Where(slot => !kept.Contains(slot.Placement)).ToList()
        );
        for (var index = 0; index < settings.Slots.Count; index++)
            Place(template, settings.Slots[index], index + 1);
    }

    private static void Place(
        PrintTemplate template,
        PrintTemplateSlotSettings settings,
        int sortOrder
    )
    {
        var slot = SlotAt(template, settings.Placement);
        if (slot is null)
        {
            slot = new PrintTemplateSlot { Placement = settings.Placement };
            template.Slots.Add(slot);
        }

        slot.Element = settings.Element;
        slot.MaxChars = settings.MaxChars;
        slot.FontKey = settings.FontKey;
        slot.TextHeightMm = settings.TextHeightMm;
        slot.PlotFoilId = settings.PlotFoilId;
        slot.SortOrder = sortOrder;
    }

    [Pure]
    private static PrintTemplateSlot? SlotAt(PrintTemplate template, PrintPlacement placement) =>
        template.Slots.SingleOrDefault(slot => slot.Placement == placement);
}
