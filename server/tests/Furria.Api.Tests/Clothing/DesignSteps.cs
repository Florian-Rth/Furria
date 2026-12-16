using System.IO.Compression;
using System.Net;
using System.Text.Json;
using System.Xml.Linq;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Builder;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;
using static Furria.Api.Tests.Clothing.PrintSteps;

namespace Furria.Api.Tests.Clothing;

internal static class DesignSteps
{
    internal const string Outline20By42 = "M0 0H20V42H0Z";
    internal const int RateCentsPerCm = 150;
    internal const string DesignRefusedKey = "designRefused";
    internal const string PriceChangedKey = "printPriceChanged";

    internal static readonly XNamespace Svg = "http://www.w3.org/2000/svg";

    internal static async Task<ShirtSetup> PersonalisableShirtAsync(
        SeededContext ctx,
        CancellationToken ct,
        int rateCentsPerCm = RateCentsPerCm
    )
    {
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var articleId = ctx.Clothing.Articles.IdOf(Shirt);
        await RateAsync(warden, rateCentsPerCm);
        var white = await FoilAsync(warden, "Weiß", White);
        await PrintAreasAsync(
            warden,
            articleId,
            Area("Brust links", PrintSide.Front, PrintPlacement.BreastLeft),
            Area(
                "Rücken oben",
                PrintSide.Back,
                PrintPlacement.BackTop,
                maxWidthMm: 300,
                maxHeightMm: 100
            )
        );
        var (_, article) = await warden.GETAsync<
            GetManagedClothingArticleById,
            GetManagedClothingArticleByIdRequest,
            GetManagedClothingArticleByIdResponse
        >(new() { ClothingArticleId = articleId });
        return new ShirtSetup(
            articleId,
            ctx.Clothing.Variants.IdOf(ShirtM),
            AreaIdOf(article, PrintPlacement.BreastLeft),
            AreaIdOf(article, PrintPlacement.BackTop),
            white
        );
    }

    internal static async Task RateAsync(HttpClient warden, int rateCentsPerCm)
    {
        var response = await warden.PUTAsync<PutClothingSettings, PutClothingSettingsRequest>(
            new() { PrintRateCentsPerCm = rateCentsPerCm }
        );
        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
    }

    internal static ClothingDesignLayerDataDto TextLayer(
        int plotFoilId,
        string text = "MIRA",
        double xMm = 0,
        double yMm = 0,
        double rotationDeg = 0,
        double scale = 1,
        PlotFont font = PlotFont.Block,
        string pathData = Outline20By42
    ) =>
        new()
        {
            Kind = DesignLayerKind.Text,
            XMm = xMm,
            YMm = yMm,
            RotationDeg = rotationDeg,
            Scale = scale,
            PlotFoilId = plotFoilId,
            Text = text,
            FontKey = font,
            PathData = pathData,
        };

    internal static ClothingDesignLayerDataDto LogoLayer(
        int printLogoId,
        int? plotFoilId,
        double widthMm = 40,
        double heightMm = 40
    ) =>
        new()
        {
            Kind = DesignLayerKind.Logo,
            XMm = 0,
            YMm = 0,
            RotationDeg = 0,
            Scale = 1,
            PlotFoilId = plotFoilId,
            PrintLogoId = printLogoId,
            BoxWidthMm = widthMm,
            BoxHeightMm = heightMm,
        };

    internal static ClothingDesignAreaDataDto On(
        int printAreaId,
        params ClothingDesignLayerDataDto[] layers
    ) => new() { PrintAreaId = printAreaId, Layers = layers };

    internal static ClothingDesignDataDto Design(params ClothingDesignAreaDataDto[] areas) =>
        new() { PrintTemplateId = null, Areas = areas };

    internal static ClothingDesignDataDto NameOnTheBack(ShirtSetup shirt) =>
        Design(On(shirt.BackAreaId, TextLayer(shirt.WhiteFoilId)));

    internal static ClothingDesignDataDto FromTemplate(
        int printTemplateId,
        params ClothingDesignAreaDataDto[] areas
    ) => new() { PrintTemplateId = printTemplateId, Areas = areas };

    internal static async Task<(HttpResponseMessage, QuoteClothingDesignResponse)> QuoteAsync(
        HttpClient member,
        int articleId,
        ClothingDesignDataDto design
    )
    {
        var (response, result) = await member.POSTAsync<
            QuoteClothingDesign,
            QuoteClothingDesignRequest,
            QuoteClothingDesignResponse
        >(new() { ClothingArticleId = articleId, Design = design });
        return (response, result);
    }

    internal static async Task<ClothingDesignDataDto> QuotedAsync(
        HttpClient member,
        ShirtSetup shirt,
        ClothingDesignDataDto design
    )
    {
        var (_, quote) = await QuoteAsync(member, shirt.ArticleId, design);
        return design with { ExpectedPrintPriceCents = quote.PrintPriceCents };
    }

    internal static async Task<int> OrderDesignAsync(
        HttpClient member,
        ShirtSetup shirt,
        ClothingDesignDataDto design,
        int quantity = 1
    )
    {
        var quoted = await QuotedAsync(member, shirt, design);
        var (response, result) = await member.POSTAsync<
            PostClothingOrder,
            PostClothingOrderRequest,
            PostClothingOrderResponse
        >(
            new()
            {
                RequestKey = Guid.NewGuid(),
                Lines =
                [
                    new()
                    {
                        ClothingVariantId = shirt.VariantId,
                        Quantity = quantity,
                        Design = quoted,
                    },
                ],
            }
        );
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return result.ClothingOrderId;
    }

    internal static async Task<IReadOnlyList<MyClothingOrderLineDto>> MyLinesAsync(
        HttpClient member,
        int orderId
    )
    {
        var (response, result) = await member.GETAsync<
            GetMyClothingOrderById,
            GetMyClothingOrderByIdRequest,
            GetMyClothingOrderByIdResponse
        >(new() { ClothingOrderId = orderId });
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return result.Order.Lines;
    }

    internal static async Task<IReadOnlyList<ManagedClothingOrderLineDto>> ManagedLinesAsync(
        HttpClient warden,
        int orderId
    )
    {
        var (response, result) = await warden.GETAsync<
            GetManagedClothingOrderById,
            GetManagedClothingOrderByIdRequest,
            GetManagedClothingOrderByIdResponse
        >(new() { ClothingOrderId = orderId });
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return result.Order.Lines;
    }

    internal static async Task HandOutAsync(HttpClient warden, int orderId, int lineId)
    {
        var response = await warden.POSTAsync<
            HandOutClothingOrderLines,
            HandOutClothingOrderLinesRequest
        >(new() { ClothingOrderId = orderId, ClothingOrderLineIds = [lineId] });
        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
    }

    internal static Task<HttpResponseMessage> PlotStartedAsync(HttpClient warden, int lineId) =>
        warden.POSTAsync<MarkClothingOrderLinePlotStarted, MarkClothingOrderLinePlotStartedRequest>(
            new() { ClothingOrderLineId = lineId }
        );

    internal static Task<HttpResponseMessage> PrintedAsync(HttpClient warden, int lineId) =>
        warden.POSTAsync<MarkClothingOrderLinePrinted, MarkClothingOrderLinePrintedRequest>(
            new() { ClothingOrderLineId = lineId }
        );

    internal static async Task<IReadOnlyDictionary<string, byte[]>> ZipEntriesAsync(
        HttpResponseMessage response
    )
    {
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("application/zip", response.Content.Headers.ContentType?.MediaType);
        await using var body = await response.Content.ReadAsStreamAsync();
        using var archive = new ZipArchive(body, ZipArchiveMode.Read);
        var entries = new Dictionary<string, byte[]>();
        foreach (var entry in archive.Entries)
        {
            await using var content = await entry.OpenAsync();
            using var copy = new MemoryStream();
            await content.CopyToAsync(copy);
            entries[entry.FullName] = copy.ToArray();
        }
        return entries;
    }

    internal static async Task<IReadOnlyList<string>> ErrorKeysOfAsync(
        HttpResponseMessage response,
        CancellationToken ct
    )
    {
        using var problem = JsonDocument.Parse(await response.Content.ReadAsStringAsync(ct));
        return
        [
            .. problem
                .RootElement.GetProperty("errors")
                .EnumerateObject()
                .Select(error => error.Name),
        ];
    }

    internal static XElement SvgOf(byte[] content) =>
        XElement.Parse(System.Text.Encoding.UTF8.GetString(content));

    internal static SeedContextBuilder WardenMemberShirtAndHoodie(SeedContextBuilder builder) =>
        WardenMemberAndShirt(builder).Clothing(clothing => HoodieInBlackAndRed(clothing));

    private static int AreaIdOf(
        GetManagedClothingArticleByIdResponse article,
        PrintPlacement placement
    ) => article.PrintAreas.Single(area => area.Placement == placement).PrintAreaId;

    internal sealed record ShirtSetup(
        int ArticleId,
        int VariantId,
        int BreastAreaId,
        int BackAreaId,
        int WhiteFoilId
    );
}
