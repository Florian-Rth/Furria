using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Builder;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;

namespace Furria.Api.Tests.Clothing;

internal static class PrintSteps
{
    internal const string Shirt = "shirt";
    internal const string ShirtM = "shirt-m";
    internal const string GuardAdmin = "garde-admin-jonas";
    internal const string Gold = "#C9A227";
    internal const string White = "#FFFFFF";

    internal const string CleanSvg =
        """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 50"><path d="M0 0H100V50H0Z"/></svg>""";

    internal const string HostileSvg = """
        <svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 100 50">
          <script>alert(1)</script>
          <image xlink:href="https://evil.example/track.png" width="10" height="10"/>
          <path d="M0 0H100V50H0Z" onclick="alert(2)"/>
        </svg>
        """;

    internal const string SvgWithoutViewBox =
        """<svg xmlns="http://www.w3.org/2000/svg" width="100" height="50"><path d="M0 0H100V50H0Z"/></svg>""";

    internal static SeedContextBuilder WardenMemberAndShirt(SeedContextBuilder builder) =>
        WardenAndMember(builder)
            .Clothing(clothing =>
                clothing
                    .AddClothingArticle(
                        Shirt,
                        "Vereinsshirt",
                        silhouette: ClothingSilhouette.TShirt,
                        isPersonalisable: true
                    )
                    .AddClothingVariant(ShirtM, Shirt, "Rot", "M", colourHex: "#C8102E")
            );

    internal static SeedContextBuilder WithGuardAdmin(SeedContextBuilder builder) =>
        WithSecondMember(builder)
            .Groups(groups => groups.AddGroupAdmin(GuardAdmin, Guard, SecondMember));

    internal static PrintAreaDataDto Area(
        string name,
        PrintSide side,
        PrintPlacement placement,
        double left = 0.1,
        double top = 0.1,
        double width = 0.2,
        double height = 0.1,
        int maxWidthMm = 100,
        int maxHeightMm = 80
    ) =>
        new()
        {
            Name = name,
            Side = side,
            Placement = placement,
            RectLeft = left,
            RectTop = top,
            RectWidth = width,
            RectHeight = height,
            MaxWidthMm = maxWidthMm,
            MaxHeightMm = maxHeightMm,
        };

    internal static PrintTemplateSlotDataDto LogoSlot(PrintPlacement placement, int plotFoilId) =>
        new()
        {
            Placement = placement,
            Element = PrintElement.Logo,
            MaxChars = null,
            FontKey = null,
            TextHeightMm = null,
            PlotFoilId = plotFoilId,
        };

    internal static PrintTemplateSlotDataDto TextSlot(
        PrintPlacement placement,
        int plotFoilId,
        int maxChars = 12,
        PlotFont font = PlotFont.Block,
        int textHeightMm = 60
    ) =>
        new()
        {
            Placement = placement,
            Element = PrintElement.Text,
            MaxChars = maxChars,
            FontKey = font,
            TextHeightMm = textHeightMm,
            PlotFoilId = plotFoilId,
        };

    internal static PrintTemplateSlotDataDto NumberSlot(
        PrintPlacement placement,
        int plotFoilId,
        int textHeightMm = 200
    ) =>
        new()
        {
            Placement = placement,
            Element = PrintElement.Number,
            MaxChars = 2,
            FontKey = PlotFont.Clear,
            TextHeightMm = textHeightMm,
            PlotFoilId = plotFoilId,
        };

    internal static async Task<int> FoilAsync(
        HttpClient warden,
        string name,
        string colourHex = Gold,
        bool isInStock = true,
        int sortOrder = 1
    )
    {
        var (response, result) = await warden.POSTAsync<
            PostPlotFoil,
            PostPlotFoilRequest,
            PostPlotFoilResponse
        >(
            new()
            {
                Name = name,
                ColourHex = colourHex,
                Material = PlotFoilMaterial.Flex,
                IsInStock = isInStock,
                SortOrder = sortOrder,
            }
        );
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return result.PlotFoilId;
    }

    internal static async Task<int> TemplateAsync(
        HttpClient warden,
        string name,
        IReadOnlyList<PrintTemplateSlotDataDto> slots,
        bool isActive = true,
        int sortOrder = 1
    )
    {
        var (response, result) = await warden.POSTAsync<
            PostPrintTemplate,
            PostPrintTemplateRequest,
            PostPrintTemplateResponse
        >(
            new()
            {
                Name = name,
                SortOrder = sortOrder,
                IsActive = isActive,
                Slots = slots,
            }
        );
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return result.PrintTemplateId;
    }

    internal static async Task PrintAreasAsync(
        HttpClient warden,
        int articleId,
        params PrintAreaDataDto[] areas
    )
    {
        var response = await warden.PUTAsync<PutPrintAreas, PutPrintAreasRequest>(
            new() { ClothingArticleId = articleId, Areas = areas }
        );
        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
    }

    internal static async Task<int> GroupLogoAsync(
        HttpClient client,
        int groupId,
        string name,
        PrintLogoKind kind = PrintLogoKind.Vector
    )
    {
        var (response, result) = await client.POSTAsync<
            PostGroupPrintLogo,
            PostGroupPrintLogoRequest,
            PostGroupPrintLogoResponse
        >(
            new()
            {
                GroupId = groupId,
                Name = name,
                Kind = kind,
                SvgMarkup = kind == PrintLogoKind.Vector ? CleanSvg : null,
            }
        );
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return result.PrintLogoId;
    }

    internal static async Task<int> MyLogoAsync(
        HttpClient client,
        string name,
        PrintLogoKind kind = PrintLogoKind.Vector
    )
    {
        var (response, result) = await client.POSTAsync<
            PostMyPrintLogo,
            PostMyPrintLogoRequest,
            PostMyPrintLogoResponse
        >(
            new()
            {
                Name = name,
                Kind = kind,
                SvgMarkup = kind == PrintLogoKind.Vector ? CleanSvg : null,
            }
        );
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return result.PrintLogoId;
    }
}
