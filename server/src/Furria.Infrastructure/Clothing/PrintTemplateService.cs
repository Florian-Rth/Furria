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
                    Fill = slot.Fill,
                    FixedText = slot.FixedText,
                    FixedLogoId = slot.FixedLogoId,
                    MaxChars = slot.MaxChars,
                    FontKey = slot.FontKey,
                    BoxLeft = slot.BoxLeft,
                    BoxTop = slot.BoxTop,
                    BoxWidth = slot.BoxWidth,
                    BoxHeight = slot.BoxHeight,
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

    public async Task<IReadOnlyList<PrintReferenceAreaSummary>> ReferenceAreasAsync(
        CancellationToken ct
    )
    {
        var areas = await _dbContext
            .PrintAreas.AsNoTracking()
            .Where(area => area.Article!.ArchivedAt == null && area.Article.IsPersonalisable)
            .OrderBy(area => area.Article!.SortOrder)
            .ThenBy(area => area.ClothingArticleId)
            .Select(area => new PrintReferenceAreaSummary(
                area.Placement,
                area.Article!.Name,
                area.Article.Variants.Where(variant => variant.IsActive)
                    .OrderBy(variant => variant.SortOrder)
                    .ThenBy(variant => variant.Id)
                    .Select(variant => variant.ColourHex)
                    .FirstOrDefault(),
                area.MaxWidthMm,
                area.MaxHeightMm
            ))
            .ToListAsync(ct);
        return [.. areas.DistinctBy(area => area.Placement)];
    }

    public async Task<Result<int>> CreateAsync(PrintTemplateSettings settings, CancellationToken ct)
    {
        await using var transaction = await _dbContext.Database.BeginTransactionAsync(ct);
        var foils = await FoilsCheckAsync(settings.Slots, [], ct);
        if (!foils.IsSuccess)
            return Result<int>.Carrying(foils);

        var logos = await FixedLogosCheckAsync(settings.Slots, ct);
        if (!logos.IsSuccess)
            return Result<int>.Carrying(logos);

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

        var logos = await FixedLogosCheckAsync(command.Settings.Slots, ct);
        if (!logos.IsSuccess)
            return logos;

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

    private async Task<Result> FixedLogosCheckAsync(
        IReadOnlyList<PrintTemplateSlotSettings> slots,
        CancellationToken ct
    )
    {
        var wanted = slots
            .Select(slot => slot.FixedLogoId)
            .OfType<int>()
            .Distinct()
            .Order()
            .ToArray();
        if (wanted.Length == 0)
            return Result.Success();

        var usable = await _dbContext
            .PrintLogos.FromSql(
                $"SELECT * FROM print_logo WHERE id = ANY({wanted}) ORDER BY id FOR SHARE"
            )
            .AsNoTracking()
            .CountAsync(
                logo =>
                    logo.OwnerGroupId == null
                    && logo.OwnerPersonId == null
                    && logo.HiddenAt == null
                    && (logo.Kind == PrintLogoKind.Vector || logo.ImageId != null),
                ct
            );
        return usable == wanted.Length
            ? Result.Success()
            : Result.NotFound(PrintMessages.UnknownTemplateLogo);
    }

    private void Apply(PrintTemplate template, PrintTemplateSettings settings)
    {
        template.Name = settings.Name;
        template.SortOrder = settings.SortOrder;
        template.IsActive = settings.IsActive;

        _dbContext.PrintTemplateSlots.RemoveRange(template.Slots);
        template.Slots =
        [
            .. settings.Slots.Select((slot, index) => SlotOf(slot, sortOrder: index + 1)),
        ];
    }

    [Pure]
    private static PrintTemplateSlot SlotOf(PrintTemplateSlotSettings settings, int sortOrder) =>
        new()
        {
            SortOrder = sortOrder,
            Placement = settings.Placement,
            Element = settings.Element,
            Fill = settings.Fill,
            FixedText = settings.FixedText,
            FixedLogoId = settings.FixedLogoId,
            MaxChars = settings.MaxChars,
            FontKey = settings.FontKey,
            BoxLeft = settings.BoxLeft,
            BoxTop = settings.BoxTop,
            BoxWidth = settings.BoxWidth,
            BoxHeight = settings.BoxHeight,
            PlotFoilId = settings.PlotFoilId,
        };
}
