using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Api.Tests.Media;
using Furria.Core.Clothing;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;
using static Furria.Api.Tests.Clothing.DesignSteps;
using static Furria.Api.Tests.Clothing.PrintSteps;

namespace Furria.Api.Tests.Clothing;

public sealed class GetClothingOrderPlotFilesTests : IClassFixture<ApiTestFixture>
{
    private const int ImageLength = 4096;

    private readonly ApiTestFixture _fixture;

    public GetClothingOrderPlotFilesTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_WriteOneSheetInMillimetresPerAreaWithOneGroupPerFoil_When_TheWardenDownloadsTheOrder()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenMemberAndShirt(builder), ct);
        var shirt = await PersonalisableShirtAsync(ctx, ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var red = await FoilAsync(warden, "Rot", "#C8102E");
        var orderId = await OrderDesignAsync(
            member,
            shirt.VariantId,
            Design(
                On(shirt.BreastAreaId, TextLayer(shirt.WhiteFoilId)),
                On(
                    shirt.BackAreaId,
                    TextLayer(shirt.WhiteFoilId, "MIRA"),
                    TextLayer(red, "10", yMm: 50),
                    TextLayer(shirt.WhiteFoilId, "FCC", xMm: 100)
                )
            )
        );

        var entries = await ZipEntriesAsync(await DownloadAsync(warden, orderId));

        Assert.Equal(2, entries.Count);
        var back = SvgOf(entries.Single(entry => entry.Key.Contains("ruecken")).Value);
        Assert.Equal(
            ("300mm", "100mm"),
            ((string?)back.Attribute("width"), (string?)back.Attribute("height"))
        );
        Assert.Equal(
            [($"foil-{shirt.WhiteFoilId}", 2), ($"foil-{red}", 1)],
            back.Elements(Svg + "g")
                .Select(group =>
                    ((string?)group.Attribute("id"), group.Elements(Svg + "path").Count())
                )
        );
    }

    [Fact]
    public async Task Should_MarkTheRasterLogoForPrintAndShipItsImage_When_ADesignCarriesAPhotoLogo()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenMemberAndShirt(builder), ct);
        var shirt = await PersonalisableShirtAsync(ctx, ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var logoId = await MyLogoAsync(member, "Mein Foto", PrintLogoKind.Raster);
        await TusUploadSteps.UploadAsync(
            member,
            TusUploadSteps.PrintLogoOwner(logoId),
            "foto.jpg",
            MediaSamples.Jpeg(ImageLength),
            ImageLength,
            ct
        );
        var orderId = await OrderDesignAsync(
            member,
            shirt.VariantId,
            Design(On(shirt.BreastAreaId, LogoLayer(logoId, plotFoilId: null)))
        );

        var entries = await ZipEntriesAsync(await DownloadAsync(warden, orderId));

        var imageName = $"druck/logo-{logoId}.jpg";
        Assert.Equal(ImageLength, entries[imageName].Length);
        var breast = SvgOf(entries.Single(entry => entry.Key.EndsWith(".svg")).Value);
        var print = Assert.Single(breast.Elements(Svg + "g"));
        Assert.Equal(PlotFile.PrintLayerId, (string?)print.Attribute("id"));
        Assert.Equal(
            imageName,
            (string?)print.Descendants(Svg + "image").Single().Attribute("href")
        );
    }

    [Fact]
    public async Task Should_NameThePhotoByItsImageType_When_TheUploadedFileNameHasNoExtension()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenMemberAndShirt(builder), ct);
        var shirt = await PersonalisableShirtAsync(ctx, ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var logoId = await MyLogoAsync(member, "Mein Foto", PrintLogoKind.Raster);
        await TusUploadSteps.UploadAsync(
            member,
            TusUploadSteps.PrintLogoOwner(logoId),
            "foto",
            MediaSamples.Jpeg(ImageLength),
            ImageLength,
            ct
        );
        var orderId = await OrderDesignAsync(
            member,
            shirt.VariantId,
            Design(On(shirt.BreastAreaId, LogoLayer(logoId, plotFoilId: null)))
        );

        var entries = await ZipEntriesAsync(await DownloadAsync(warden, orderId));

        Assert.Contains($"druck/logo-{logoId}.jpg", entries.Keys);
    }

    [Fact]
    public async Task Should_KeepEveryIdUniqueOnTheSheet_When_TwoLogosShareTheirInnerIds()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenMemberAndShirt(builder), ct);
        var shirt = await PersonalisableShirtAsync(ctx, ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var star = await SvgLogoAsync(member, "Stern", "M0 0H100V50H0Z");
        var moon = await SvgLogoAsync(member, "Mond", "M0 0H50V50H0Z");
        var orderId = await OrderDesignAsync(
            member,
            shirt.VariantId,
            Design(
                On(
                    shirt.BackAreaId,
                    LogoLayer(star, shirt.WhiteFoilId),
                    LogoLayer(moon, shirt.WhiteFoilId) with
                    {
                        XMm = 100,
                    }
                )
            )
        );

        var entries = await ZipEntriesAsync(await DownloadAsync(warden, orderId));

        var back = SvgOf(Assert.Single(entries).Value);
        var uses = back.Descendants(Svg + "rect")
            .Select(rect => (string?)rect.Attribute("clip-path"))
            .OfType<string>()
            .ToList();
        var ids = back.Descendants()
            .Select(element => (string?)element.Attribute("id"))
            .OfType<string>()
            .ToList();
        Assert.Equal(ids.Count, ids.Distinct().Count());
        Assert.Equal(2, uses.Distinct().Count());
        Assert.All(uses, use => Assert.Contains(use[5..^1], ids));
    }

    [Fact]
    public async Task Should_ReturnNotFound_When_TheOrderHasNothingToPlot()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var ctx = await _fixture.BuildAsync(
            builder =>
                WardenMemberAndShirt(builder)
                    .Clothing(clothing =>
                        clothing
                            .AddClothingOrder("plain", Member, now.AddDays(-1))
                            .AddClothingOrderLine(
                                "plain-line",
                                "plain",
                                ShirtM,
                                supply: ClothingSupply.Waiting
                            )
                    ),
            ct
        );
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);

        var response = await DownloadAsync(warden, ctx.Clothing.Orders.IdOf("plain"));

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    private static async Task<int> SvgLogoAsync(HttpClient member, string name, string clip)
    {
        var (response, result) = await member.POSTAsync<
            PostMyPrintLogo,
            PostMyPrintLogoRequest,
            PostMyPrintLogoResponse
        >(
            new()
            {
                Name = name,
                Kind = PrintLogoKind.Vector,
                SvgMarkup =
                    $"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 50"><defs><clipPath id="a"><path d="{clip}"/></clipPath></defs><rect width="100" height="50" clip-path="url(#a)"/></svg>""",
            }
        );
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return result.PrintLogoId;
    }

    private static Task<HttpResponseMessage> DownloadAsync(HttpClient warden, int orderId) =>
        warden.GETAsync<GetClothingOrderPlotFiles, GetClothingOrderPlotFilesRequest>(
            new() { ClothingOrderId = orderId }
        );
}
