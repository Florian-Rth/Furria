using System.Diagnostics.Contracts;
using System.Globalization;
using System.Linq.Expressions;
using System.Text;
using Furria.Application.Clothing;
using Furria.Application.Results;
using Furria.Core.Clothing;
using Furria.Core.Website;
using Furria.Infrastructure.Media;
using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.Clothing;

public sealed class ClothingPlotService
{
    private const string SvgExtension = ".svg";
    private const string PrintFolder = "druck/";

    private readonly AppDbContext _dbContext;
    private readonly MediaRoot _mediaRoot;

    public ClothingPlotService(AppDbContext dbContext, MediaRoot mediaRoot)
    {
        _dbContext = dbContext;
        _mediaRoot = mediaRoot;
    }

    public async Task<Result<PlotBundle>> LineBundleAsync(
        int clothingOrderLineId,
        CancellationToken ct
    )
    {
        var line = await _dbContext
            .ClothingOrderLines.AsNoTracking()
            .Where(row => row.Id == clothingOrderLineId)
            .Select(row => new { IsPersonalised = row.ClothingDesignId != null })
            .SingleOrDefaultAsync(ct);
        if (line is null)
            return Result<PlotBundle>.NotFound(PrintMessages.UnknownPlotLine);
        if (!line.IsPersonalised)
            return Result<PlotBundle>.Conflict(PrintMessages.LineNotPersonalised);

        return await BundleAsync(
            $"plot-zeile-{Text(clothingOrderLineId)}",
            row => row.Id == clothingOrderLineId,
            ct
        );
    }

    public async Task<Result<PlotBundle>> OrderBundleAsync(
        int clothingOrderId,
        CancellationToken ct
    )
    {
        if (!await _dbContext.ClothingOrders.AnyAsync(order => order.Id == clothingOrderId, ct))
            return Result<PlotBundle>.NotFound(ClothingMessages.UnknownOrder);

        return await BundleAsync(
            $"plot-bestellung-{Text(clothingOrderId)}",
            row =>
                row.ClothingOrderId == clothingOrderId && row.State == ClothingOrderLineState.Open,
            ct
        );
    }

    public async Task<Result<PlotBundle>> BatchBundleAsync(
        int clothingBatchId,
        CancellationToken ct
    )
    {
        if (!await _dbContext.ClothingBatches.AnyAsync(batch => batch.Id == clothingBatchId, ct))
            return Result<PlotBundle>.NotFound(ClothingMessages.UnknownBatch);

        return await BundleAsync(
            $"plot-sammelbestellung-{Text(clothingBatchId)}",
            row =>
                row.ClothingBatchId == clothingBatchId && row.State == ClothingOrderLineState.Open,
            ct
        );
    }

    private async Task<Result<PlotBundle>> BundleAsync(
        string fileName,
        Expression<Func<ClothingOrderLine, bool>> scope,
        CancellationToken ct
    )
    {
        var lines = await _dbContext
            .ClothingOrderLines.AsNoTracking()
            .Where(scope)
            .Where(row => row.Design != null)
            .OrderBy(row => row.ClothingOrderId)
            .ThenBy(row => row.Id)
            .Select(row => new PlotLineRow(
                row.Id,
                row.ClothingOrderId,
                row.Order!.Person == null
                    ? null
                    : row.Order.Person.FirstName + " " + row.Order.Person.LastName,
                row.Variant!.Article!.Name,
                row.Variant.ColourName,
                row.Variant.Size,
                row.Design!.Document
            ))
            .ToListAsync(ct);
        if (lines.Count == 0)
            return Result<PlotBundle>.NotFound(PrintMessages.NothingToPlot);

        var logos = await LogoArtAsync(lines, ct);
        if (lines.Any(line => LacksCutArtwork(line.Document, logos.Art)))
            return Result<PlotBundle>.Conflict(PrintMessages.LogoArtworkMissing);

        var entries = lines
            .SelectMany(line => SheetsOf(line, logos.Art))
            .Concat(logos.Files)
            .ToList();
        return Result<PlotBundle>.Success(new() { FileName = fileName, Entries = entries });
    }

    private async Task<LogoBundle> LogoArtAsync(
        IReadOnlyList<PlotLineRow> lines,
        CancellationToken ct
    )
    {
        var logoIds = lines
            .SelectMany(line => line.Document.Areas)
            .SelectMany(area => area.Layers)
            .Select(layer => layer.Logo?.PrintLogoId)
            .OfType<int>()
            .Distinct()
            .ToList();
        var logos = await _dbContext
            .PrintLogos.AsNoTracking()
            .Where(logo => logoIds.Contains(logo.Id))
            .Select(logo => new
            {
                logo.Id,
                logo.SvgMarkup,
                StorageKey = logo.Image == null ? (Guid?)null : logo.Image.StorageKey,
                ContentType = logo.Image == null ? null : logo.Image.ContentType,
            })
            .ToListAsync(ct);

        var art = new Dictionary<int, PlotLogoArt>();
        var files = new List<PlotBundleEntry>();
        foreach (var logo in logos)
        {
            var raster = logo.StorageKey is { } key
                ? await RasterAsync(logo.Id, key, logo.ContentType, ct)
                : null;
            if (raster is not null)
                files.Add(raster);
            art[logo.Id] = new PlotLogoArt(logo.SvgMarkup, raster?.Name);
        }
        return new LogoBundle(art, files);
    }

    private async Task<PlotBundleEntry?> RasterAsync(
        int printLogoId,
        Guid storageKey,
        string? contentType,
        CancellationToken ct
    )
    {
        if (!_mediaRoot.HasOriginalOf(storageKey))
            return null;

        var name = $"{PrintFolder}logo-{Text(printLogoId)}{RasterExtensionOf(contentType)}";
        return new PlotBundleEntry(
            name,
            await File.ReadAllBytesAsync(_mediaRoot.OriginalPathOf(storageKey), ct)
        );
    }

    [Pure]
    private static bool LacksCutArtwork(
        ClothingDesignDocument document,
        IReadOnlyDictionary<int, PlotLogoArt> logos
    ) =>
        document
            .Areas.SelectMany(area => area.Layers)
            .Any(layer =>
                layer is { Foil: not null, Logo: { } logo }
                && logos.GetValueOrDefault(logo.PrintLogoId)?.SvgMarkup is null
            );

    [Pure]
    private static IEnumerable<PlotBundleEntry> SheetsOf(
        PlotLineRow line,
        IReadOnlyDictionary<int, PlotLogoArt> logos
    )
    {
        var holder = line.PersonName ?? "Gelöschte Person";
        var named = line
            .Document.Areas.Select(area => (Area: area, Name: EntryNameOf(line, holder, area.Name)))
            .ToList();
        var sharedNames = named
            .GroupBy(sheet => sheet.Name)
            .Where(group => group.Count() > 1)
            .Select(group => group.Key)
            .ToHashSet();
        return named.Select(sheet =>
            SheetOf(
                line,
                holder,
                sheet.Area,
                sharedNames.Contains(sheet.Name)
                    ? EntryNameOf(line, holder, $"{sheet.Area.Name} {Text(sheet.Area.PrintAreaId)}")
                    : sheet.Name,
                logos
            )
        );
    }

    [Pure]
    private static string EntryNameOf(PlotLineRow line, string holder, string areaName) =>
        WebsiteAddress.IdSlugOf(line.ClothingOrderLineId, $"{holder} {areaName}") + SvgExtension;

    [Pure]
    private static PlotBundleEntry SheetOf(
        PlotLineRow line,
        string holder,
        DesignArea area,
        string entryName,
        IReadOnlyDictionary<int, PlotLogoArt> logos
    )
    {
        var title =
            $"Bestellung {Text(line.ClothingOrderId)} · Position {Text(line.ClothingOrderLineId)} · {holder} · {line.ArticleName} {line.ColourName} {line.Size} · {area.Name}";
        return new PlotBundleEntry(
            entryName,
            Encoding.UTF8.GetBytes(PlotFile.SvgOf(title, area, logos))
        );
    }

    [Pure]
    private static string RasterExtensionOf(string? contentType) =>
        contentType switch
        {
            "image/png" => ".png",
            "image/jpeg" => ".jpg",
            "image/webp" => ".webp",
            _ => ".bin",
        };

    [Pure]
    private static string Text(int id) => id.ToString(CultureInfo.InvariantCulture);

    private sealed record PlotLineRow(
        int ClothingOrderLineId,
        int ClothingOrderId,
        string? PersonName,
        string ArticleName,
        string ColourName,
        string Size,
        ClothingDesignDocument Document
    );

    private sealed record LogoBundle(
        IReadOnlyDictionary<int, PlotLogoArt> Art,
        IReadOnlyList<PlotBundleEntry> Files
    );
}
