using System.Diagnostics.Contracts;
using Furria.Application.Clothing;
using Furria.Application.Results;
using Furria.Core.Clothing;
using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.Clothing;

public sealed class ClothingDesignService
{
    private readonly AppDbContext _dbContext;
    private readonly ClothingSettingsService _settings;
    private readonly TimeProvider _timeProvider;

    public ClothingDesignService(
        AppDbContext dbContext,
        ClothingSettingsService settings,
        TimeProvider timeProvider
    )
    {
        _dbContext = dbContext;
        _settings = settings;
        _timeProvider = timeProvider;
    }

    public async Task<Result<ClothingDesignQuote>> QuoteAsync(
        ClothingDesignQuoteQuery query,
        CancellationToken ct
    )
    {
        var groupIds = await ClothingAudiences.GroupIdsOfAsync(
            _dbContext,
            query.PersonId,
            _timeProvider,
            ct
        );
        var basis = await BasisOfAsync(query.PersonId, groupIds, ct);
        var design = await DesignOfAsync(basis, query.ClothingArticleId, query.Design, ct);
        if (!design.IsSuccess)
            return Result<ClothingDesignQuote>.Carrying(design);

        return Result<ClothingDesignQuote>.Success(
            new()
            {
                PrintPriceCents = design.Value.PrintPriceCents,
                Areas =
                [
                    .. design.Value.Document.Areas.Select(area => new ClothingDesignAreaQuote(
                        area.PrintAreaId,
                        area.DesignHeightMm,
                        area.PriceCents
                    )),
                ],
            }
        );
    }

    internal async Task<DesignBasis> BasisOfAsync(
        int personId,
        IReadOnlyCollection<int> groupIds,
        CancellationToken ct
    ) => new(personId, groupIds, await _settings.PrintRateCentsPerCmAsync(ct));

    internal async Task<Result<ClothingDesign>> DesignOfAsync(
        DesignBasis basis,
        int clothingArticleId,
        ClothingDesignDraft draft,
        CancellationToken ct
    )
    {
        var article = await ArticleCheckAsync(clothingArticleId, basis.GroupIds, ct);
        if (!article.IsSuccess)
            return Result<ClothingDesign>.Carrying(article);
        if (basis.PrintRateCentsPerCm <= 0)
            return Result<ClothingDesign>.Conflict(PrintMessages.PersonalisationNotOffered);

        var design = await DrawAsync(basis, clothingArticleId, draft, ct);
        return design.UnderField(PrintMessages.DesignRefusedField);
    }

    private async Task<Result<ClothingDesign>> DrawAsync(
        DesignBasis basis,
        int clothingArticleId,
        ClothingDesignDraft draft,
        CancellationToken ct
    )
    {
        var areas = await _dbContext
            .PrintAreas.AsNoTracking()
            .Where(area => area.ClothingArticleId == clothingArticleId)
            .ToDictionaryAsync(area => area.Id, ct);
        if (draft.Areas.Any(area => !areas.ContainsKey(area.PrintAreaId)))
            return Result<ClothingDesign>.NotFound(PrintMessages.UnknownDesignArea);

        var template = await TemplateCheckAsync(draft, [.. areas.Values], basis.GroupIds, ct);
        if (!template.IsSuccess)
            return Result<ClothingDesign>.Carrying(template);

        var foils = await FoilsAsync(draft, ct);
        if (!foils.IsSuccess)
            return Result<ClothingDesign>.Carrying(foils);

        var logos = await LogosAsync(draft, basis, FixedLogoIdsOf(template.Value), ct);
        if (!logos.IsSuccess)
            return Result<ClothingDesign>.Carrying(logos);

        var document = DocumentCheck(
            draft,
            areas,
            foils.Value,
            logos.Value,
            basis.PrintRateCentsPerCm
        );
        if (!document.IsSuccess)
            return Result<ClothingDesign>.Carrying(document);
        if (template.Value is { } filledTemplate && !LiesInItsSlots(filledTemplate, document.Value))
            return Result<ClothingDesign>.Validation(PrintMessages.LayerOutsideSlot);

        var design = new ClothingDesign
        {
            PrintTemplateId = template.Value?.Id,
            TemplateName = template.Value?.Name,
            PrintPriceCents = document.Value.Areas.Sum(area => area.PriceCents),
            Foils =
            [
                .. foils
                    .Value.Keys.Order()
                    .Select(foilId => new ClothingDesignFoil { PlotFoilId = foilId }),
            ],
        };
        design.Draw(document.Value);
        return Result<ClothingDesign>.Success(design);
    }

    private async Task<Result> ArticleCheckAsync(
        int clothingArticleId,
        IReadOnlyCollection<int> groupIds,
        CancellationToken ct
    )
    {
        var article = await _dbContext
            .ClothingArticles.AsNoTracking()
            .Include(row => row.Groups)
            .SingleOrDefaultAsync(row => row.Id == clothingArticleId, ct);
        if (article is null || !ClothingAudiences.IsVisibleTo(article, groupIds))
            return Result.NotFound(ClothingMessages.UnknownArticle);
        if (article.ArchivedAt is not null)
            return Result.Conflict(ClothingMessages.NotOrderable);

        return article.IsPersonalisable
            ? Result.Success()
            : Result.Conflict(PrintMessages.NotPersonalisableArticle);
    }

    private async Task<Result<PrintTemplate?>> TemplateCheckAsync(
        ClothingDesignDraft draft,
        IReadOnlyList<PrintArea> areas,
        IReadOnlyCollection<int> groupIds,
        CancellationToken ct
    )
    {
        if (draft.PrintTemplateId is not { } templateId)
            return Result<PrintTemplate?>.Success(null);

        var template = await _dbContext
            .PrintTemplates.FromSql(
                $"SELECT * FROM print_template WHERE id = {templateId} AND retired_at IS NULL FOR SHARE"
            )
            .AsNoTracking()
            .Include(row => row.Slots)
            .SingleOrDefaultAsync(ct);
        if (template is null)
            return Result<PrintTemplate?>.NotFound(PrintMessages.UnknownTemplate);
        if (!template.IsActive)
            return Result<PrintTemplate?>.Conflict(PrintMessages.RetiredTemplate);

        var groupNames = await GroupNamesAsync(template, groupIds, ct);
        var filled = TemplateDesignCheck(template, areas, groupNames, draft);
        return filled.IsSuccess
            ? Result<PrintTemplate?>.Success(template)
            : Result<PrintTemplate?>.Carrying(filled);
    }

    private async Task<IReadOnlyCollection<string>> GroupNamesAsync(
        PrintTemplate template,
        IReadOnlyCollection<int> groupIds,
        CancellationToken ct
    ) =>
        template.Slots.Any(slot => slot.Fill == PrintSlotFill.GroupName)
            ? await _dbContext
                .Groups.AsNoTracking()
                .Where(group => groupIds.Contains(group.Id))
                .Select(group => group.Name)
                .ToListAsync(ct)
            : [];

    private async Task<Result<Dictionary<int, PlotFoil>>> FoilsAsync(
        ClothingDesignDraft draft,
        CancellationToken ct
    )
    {
        var foilIds = LayersOf(draft)
            .Select(layer => layer.PlotFoilId)
            .OfType<int>()
            .Distinct()
            .Order()
            .ToArray();
        var foils = await _dbContext
            .PlotFoils.FromSql(
                $"SELECT * FROM plot_foil WHERE id = ANY({foilIds}) ORDER BY id FOR SHARE"
            )
            .AsNoTracking()
            .ToDictionaryAsync(foil => foil.Id, ct);
        if (foils.Count != foilIds.Length)
            return Result<Dictionary<int, PlotFoil>>.NotFound(PrintMessages.UnknownDesignFoil);

        return foils.Values.All(foil => foil.IsInStock && foil.RetiredAt is null)
            ? Result<Dictionary<int, PlotFoil>>.Success(foils)
            : Result<Dictionary<int, PlotFoil>>.Conflict(PrintMessages.FoilNotInStock);
    }

    private async Task<Result<Dictionary<int, PrintLogo>>> LogosAsync(
        ClothingDesignDraft draft,
        DesignBasis basis,
        IReadOnlyCollection<int> fixedLogoIds,
        CancellationToken ct
    )
    {
        var logoIds = LayersOf(draft)
            .Select(layer => layer.PrintLogoId)
            .OfType<int>()
            .Distinct()
            .ToList();
        var logos = await _dbContext
            .PrintLogos.AsNoTracking()
            .Where(logo =>
                logoIds.Contains(logo.Id)
                && logo.HiddenAt == null
                && (logo.Kind == PrintLogoKind.Vector || logo.ImageId != null)
                && (
                    logo.OwnerPersonId == basis.PersonId
                    || fixedLogoIds.Contains(logo.Id)
                    || (
                        logo.OwnerGroupId != null
                        && logo.OwnerGroup!.ArchivedOn == null
                        && basis.GroupIds.Contains(logo.OwnerGroupId.Value)
                    )
                )
            )
            .ToDictionaryAsync(logo => logo.Id, ct);
        return logos.Count == logoIds.Count
            ? Result<Dictionary<int, PrintLogo>>.Success(logos)
            : Result<Dictionary<int, PrintLogo>>.NotFound(PrintMessages.UnknownDesignLogo);
    }

    [Pure]
    private static IReadOnlyCollection<int> FixedLogoIdsOf(PrintTemplate? template) =>
        [.. template?.Slots.Select(slot => slot.FixedLogoId).OfType<int>() ?? []];

    [Pure]
    private static Result TemplateDesignCheck(
        PrintTemplate template,
        IReadOnlyList<PrintArea> areas,
        IReadOnlyCollection<string> groupNames,
        ClothingDesignDraft draft
    )
    {
        var placementOfArea = areas.ToDictionary(area => area.Id, area => area.Placement);
        var slotsOf = SlotsByPlacement(template);
        if (slotsOf.Keys.Except(placementOfArea.Values).Any())
            return Result.Conflict(PrintMessages.TemplateNotOffered);
        if (
            draft.Areas.Count != slotsOf.Count
            || draft.Areas.Any(area =>
                !slotsOf.TryGetValue(placementOfArea[area.PrintAreaId], out var slots)
                || slots.Count != area.Layers.Count
            )
        )
            return Result.Validation(PrintMessages.TemplateSlotsUnfilled);

        foreach (var area in draft.Areas)
        foreach (var (slot, layer) in slotsOf[placementOfArea[area.PrintAreaId]].Zip(area.Layers))
        {
            var filled = SlotCheck(slot, layer, groupNames);
            if (!filled.IsSuccess)
                return filled;
        }
        return Result.Success();
    }

    [Pure]
    private static Dictionary<PrintPlacement, List<PrintTemplateSlot>> SlotsByPlacement(
        PrintTemplate template
    ) =>
        template
            .Slots.OrderBy(slot => slot.SortOrder)
            .GroupBy(slot => slot.Placement)
            .ToDictionary(group => group.Key, group => group.ToList());

    [Pure]
    private static bool LiesInItsSlots(PrintTemplate template, ClothingDesignDocument document)
    {
        var slotsOf = SlotsByPlacement(template);
        return document.Areas.All(area =>
            slotsOf[area.Placement]
                .Zip(area.Layers)
                .All(pair =>
                    DesignMeasure.BoundsOf(pair.Second) is { } bounds
                    && bounds.LiesWithin(
                        BoxOf(pair.First, area.MaxWidthMm, area.MaxHeightMm),
                        DesignMeasure.ToleranceMm
                    )
                )
        );
    }

    [Pure]
    private static MmBox BoxOf(PrintTemplateSlot slot, int areaWidthMm, int areaHeightMm) =>
        new(
            slot.BoxLeft * areaWidthMm,
            slot.BoxTop * areaHeightMm,
            (slot.BoxLeft + slot.BoxWidth) * areaWidthMm,
            (slot.BoxTop + slot.BoxHeight) * areaHeightMm
        );

    [Pure]
    private static Result SlotCheck(
        PrintTemplateSlot slot,
        ClothingDesignLayerDraft layer,
        IReadOnlyCollection<string> groupNames
    )
    {
        var element = ElementCheck(slot, layer);
        if (!element.IsSuccess)
            return element;

        return slot.Fill switch
        {
            PrintSlotFill.Fixed => FixedCheck(slot, layer),
            PrintSlotFill.GroupName => groupNames.Contains(layer.Text ?? "")
                ? Result.Success()
                : Result.Validation(PrintMessages.ForeignGroupName),
            _ => MemberTextCheck(slot, layer.Text ?? ""),
        };
    }

    [Pure]
    private static Result ElementCheck(PrintTemplateSlot slot, ClothingDesignLayerDraft layer)
    {
        if (layer.Kind == DesignLayerKind.Shape)
            return Result.Validation(PrintMessages.ShapeInTemplate);

        var expected =
            slot.Element == PrintElement.Logo ? DesignLayerKind.Logo : DesignLayerKind.Text;
        if (layer.Kind != expected)
            return Result.Validation(PrintMessages.TemplateSlotMismatch);

        return expected == DesignLayerKind.Text && layer.FontKey != slot.FontKey
            ? Result.Validation(PrintMessages.TemplateFontMismatch)
            : Result.Success();
    }

    [Pure]
    private static Result FixedCheck(PrintTemplateSlot slot, ClothingDesignLayerDraft layer)
    {
        var keepsContent =
            slot.Element == PrintElement.Logo
                ? layer.PrintLogoId == slot.FixedLogoId
                : layer.Text == slot.FixedText;
        var keepsFoil = layer.PlotFoilId is null || layer.PlotFoilId == slot.PlotFoilId;
        return keepsContent && keepsFoil
            ? Result.Success()
            : Result.Validation(PrintMessages.FixedSlotChanged);
    }

    [Pure]
    private static Result MemberTextCheck(PrintTemplateSlot slot, string text)
    {
        if (slot.MaxChars is { } maxChars && text.Length > maxChars)
            return Result.Validation(PrintMessages.TemplateTextTooLong);

        return slot.Element == PrintElement.Number && !text.All(char.IsAsciiDigit)
            ? Result.Validation(PrintMessages.NumberNotDigits)
            : Result.Success();
    }

    [Pure]
    private static Result<ClothingDesignDocument> DocumentCheck(
        ClothingDesignDraft draft,
        IReadOnlyDictionary<int, PrintArea> areas,
        IReadOnlyDictionary<int, PlotFoil> foils,
        IReadOnlyDictionary<int, PrintLogo> logos,
        int printRateCentsPerCm
    )
    {
        var designed = new List<DesignArea>();
        foreach (var draftArea in draft.Areas)
        {
            var area = AreaCheck(
                draftArea,
                areas[draftArea.PrintAreaId],
                foils,
                logos,
                printRateCentsPerCm
            );
            if (!area.IsSuccess)
                return Result<ClothingDesignDocument>.Carrying(area);

            designed.Add(area.Value);
        }
        return Result<ClothingDesignDocument>.Success(new() { Areas = designed });
    }

    [Pure]
    private static Result<DesignArea> AreaCheck(
        ClothingDesignAreaDraft draft,
        PrintArea area,
        IReadOnlyDictionary<int, PlotFoil> foils,
        IReadOnlyDictionary<int, PrintLogo> logos,
        int printRateCentsPerCm
    )
    {
        var layers = new List<DesignLayer>();
        var bounds = new List<MmBox>();
        foreach (var draftLayer in draft.Layers)
        {
            var incomplete = DesignLayerRules.CompletenessCheck(draftLayer, logos);
            if (!incomplete.IsSuccess)
                return Result<DesignArea>.Carrying(incomplete);

            var layer = LayerOf(draftLayer, foils, logos);
            if (DesignMeasure.BoundsOf(layer) is not { Width: > 0, Height: > 0 } box)
                return Result<DesignArea>.Validation(PrintMessages.UnreadablePath);
            if (!box.LiesWithin(area.MaxWidthMm, area.MaxHeightMm, DesignMeasure.ToleranceMm))
                return Result<DesignArea>.Validation(PrintMessages.LayerOutsideArea);

            layers.Add(layer);
            bounds.Add(box);
        }

        var heightMm = DesignMeasure.HeightOf(bounds);
        return Result<DesignArea>.Success(
            new()
            {
                PrintAreaId = area.Id,
                Name = area.Name,
                Side = area.Side,
                Placement = area.Placement,
                MaxWidthMm = area.MaxWidthMm,
                MaxHeightMm = area.MaxHeightMm,
                DesignHeightMm = heightMm,
                PriceCents = DesignMeasure.PriceCentsOf(heightMm, printRateCentsPerCm),
                Layers = layers,
            }
        );
    }

    [Pure]
    private static DesignLayer LayerOf(
        ClothingDesignLayerDraft draft,
        IReadOnlyDictionary<int, PlotFoil> foils,
        IReadOnlyDictionary<int, PrintLogo> logos
    ) =>
        new()
        {
            Kind = draft.Kind,
            XMm = draft.XMm,
            YMm = draft.YMm,
            RotationDeg = draft.RotationDeg,
            Scale = draft.Scale,
            Foil = draft.PlotFoilId is { } foilId ? FoilOf(foils[foilId]) : null,
            Text = draft.Kind == DesignLayerKind.Text ? draft.Text : null,
            FontKey = draft.Kind == DesignLayerKind.Text ? draft.FontKey : null,
            PathData = draft.Kind == DesignLayerKind.Logo ? null : draft.PathData,
            Logo = draft.PrintLogoId is { } logoId ? LogoOf(logos[logoId]) : null,
            BoxWidthMm = draft.Kind == DesignLayerKind.Logo ? draft.BoxWidthMm : null,
            BoxHeightMm = draft.Kind == DesignLayerKind.Logo ? draft.BoxHeightMm : null,
        };

    [Pure]
    private static DesignFoil FoilOf(PlotFoil foil) =>
        new()
        {
            PlotFoilId = foil.Id,
            Name = foil.Name,
            ColourHex = foil.ColourHex,
            Material = foil.Material,
        };

    [Pure]
    private static DesignLogo LogoOf(PrintLogo logo) =>
        new()
        {
            PrintLogoId = logo.Id,
            Name = logo.Name,
            Kind = logo.Kind,
        };

    [Pure]
    private static IEnumerable<ClothingDesignLayerDraft> LayersOf(ClothingDesignDraft draft) =>
        draft.Areas.SelectMany(area => area.Layers);
}

internal sealed record DesignBasis(
    int PersonId,
    IReadOnlyCollection<int> GroupIds,
    int PrintRateCentsPerCm
);
