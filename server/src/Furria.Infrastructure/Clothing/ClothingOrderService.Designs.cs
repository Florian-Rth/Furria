using Furria.Application.Clothing;
using Furria.Core.Clothing;
using Furria.Core.Media;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.Clothing;

public sealed partial class ClothingOrderService
{
    public async Task<ClothingDesignDetails?> LineDesignAsync(
        ClothingLineDesignQuery query,
        CancellationToken ct
    )
    {
        var design = await _dbContext
            .ClothingOrderLines.AsNoTracking()
            .Where(line =>
                line.Id == query.ClothingOrderLineId
                && line.ClothingOrderId == query.ClothingOrderId
                && (query.OrdererPersonId == null || line.Order!.PersonId == query.OrdererPersonId)
            )
            .Select(line => line.Design)
            .SingleOrDefaultAsync(ct);
        if (design is null)
            return null;

        var logos = await LogoArtworkOfAsync(design.Document, ct);
        return new()
        {
            ClothingDesignId = design.Id,
            TemplateName = design.TemplateName,
            PrintPriceCents = design.PrintPriceCents,
            Areas = [.. design.Document.Areas.Select(area => DesignAreaOf(area, logos))],
        };
    }

    public async Task BlankDesignTextsOfAsync(int personId, CancellationToken ct)
    {
        var designs = await _dbContext
            .ClothingDesigns.Where(design =>
                _dbContext.ClothingOrderLines.Any(line =>
                    line.ClothingDesignId == design.Id && line.Order!.PersonId == personId
                )
            )
            .ToListAsync(ct);
        foreach (var design in designs)
            design.Draw(design.Document.WithoutTexts());
        await _dbContext.SaveChangesAsync(ct);
    }

    private async Task<IReadOnlyDictionary<int, LogoArtwork>> LogoArtworkOfAsync(
        ClothingDesignDocument document,
        CancellationToken ct
    )
    {
        var logoIds = document
            .Areas.SelectMany(area => area.Layers)
            .Select(layer => layer.Logo?.PrintLogoId)
            .OfType<int>()
            .Distinct()
            .ToList();
        return await _dbContext
            .PrintLogos.AsNoTracking()
            .Where(logo => logoIds.Contains(logo.Id))
            .Select(logo => new LogoArtwork(
                logo.Id,
                logo.SvgMarkup,
                logo.ImageId,
                logo.Image == null ? null : logo.Image.RenderedAt
            ))
            .ToDictionaryAsync(logo => logo.PrintLogoId, ct);
    }

    private ClothingDesignAreaDetails DesignAreaOf(
        DesignArea area,
        IReadOnlyDictionary<int, LogoArtwork> logos
    ) =>
        new()
        {
            PrintAreaId = area.PrintAreaId,
            Name = area.Name,
            Side = area.Side,
            Placement = area.Placement,
            MaxWidthMm = area.MaxWidthMm,
            MaxHeightMm = area.MaxHeightMm,
            DesignHeightMm = area.DesignHeightMm,
            PriceCents = area.PriceCents,
            Layers = [.. area.Layers.Select(layer => DesignLayerOf(layer, logos))],
        };

    private ClothingDesignLayerDetails DesignLayerOf(
        DesignLayer layer,
        IReadOnlyDictionary<int, LogoArtwork> logos
    ) =>
        new()
        {
            Kind = layer.Kind,
            XMm = layer.XMm,
            YMm = layer.YMm,
            RotationDeg = layer.RotationDeg,
            Scale = layer.Scale,
            Foil = layer.Foil,
            Text = layer.Text,
            FontKey = layer.FontKey,
            PathData = layer.PathData,
            Logo = layer.Logo is { } logo
                ? DesignLogoOf(logo, logos.GetValueOrDefault(logo.PrintLogoId))
                : null,
            BoxWidthMm = layer.BoxWidthMm,
            BoxHeightMm = layer.BoxHeightMm,
        };

    private ClothingDesignLogoDetails DesignLogoOf(DesignLogo logo, LogoArtwork? artwork) =>
        new()
        {
            PrintLogoId = logo.PrintLogoId,
            Name = logo.Name,
            Kind = logo.Kind,
            SvgMarkup = artwork?.SvgMarkup,
            Image = artwork is null
                ? null
                : _pictures.Of(
                    MediaOwner.PrintLogo(logo.PrintLogoId),
                    artwork.ImageId,
                    artwork.ImageRenderedAt
                ),
        };

    private sealed record LogoArtwork(
        int PrintLogoId,
        string? SvgMarkup,
        int? ImageId,
        DateTimeOffset? ImageRenderedAt
    );
}
