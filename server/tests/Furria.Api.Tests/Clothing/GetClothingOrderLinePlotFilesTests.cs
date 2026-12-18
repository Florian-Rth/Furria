using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Api.Endpoints.Persons;
using Furria.Application.Authorization;
using Furria.Core.Clothing;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;
using static Furria.Api.Tests.Clothing.DesignSteps;
using static Furria.Api.Tests.Clothing.PrintSteps;

namespace Furria.Api.Tests.Clothing;

public sealed class GetClothingOrderLinePlotFilesTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public GetClothingOrderLinePlotFilesTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_HoldOnlyThatPiecesSheets_When_TheWardenDownloadsOneLine()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenMemberAndShirt(builder), ct);
        var shirt = await PersonalisableShirtAsync(ctx, ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var orderId = await OrderDesignAsync(member, shirt, NameOnTheBack(shirt), quantity: 2);
        var lineId = (await MyLinesAsync(member, orderId))[0].ClothingOrderLineId;

        var entries = await ZipEntriesAsync(await DownloadAsync(warden, lineId));

        var sheet = Assert.Single(entries);
        Assert.StartsWith($"{lineId}-", sheet.Key);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_ThePieceIsNotPersonalised()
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

        var response = await DownloadAsync(warden, ctx.Clothing.Lines.IdOf("plain-line"));

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
    }

    [Fact]
    public async Task Should_GiveEveryAreaItsOwnSheet_When_TwoAreasCarryTheSameName()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenMemberAndShirt(builder), ct);
        var shirt = await PersonalisableShirtAsync(ctx, ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        await PrintAreasAsync(
            warden,
            shirt.ArticleId,
            Area("Name", PrintSide.Front, PrintPlacement.BreastLeft),
            Area("Name", PrintSide.Back, PrintPlacement.BackTop, maxWidthMm: 300, maxHeightMm: 100)
        );
        var orderId = await OrderDesignAsync(
            member,
            shirt,
            Design(
                On(shirt.BreastAreaId, TextLayer(shirt.WhiteFoilId)),
                On(shirt.BackAreaId, TextLayer(shirt.WhiteFoilId))
            )
        );
        var lineId = (await MyLinesAsync(member, orderId))[0].ClothingOrderLineId;

        var entries = await ZipEntriesAsync(await DownloadAsync(warden, lineId));

        Assert.Equal(2, entries.Count);
    }

    [Fact]
    public async Task Should_WriteTheScaleInFull_When_ALayerIsScaledByAFineFactor()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenMemberAndShirt(builder), ct);
        var shirt = await PersonalisableShirtAsync(ctx, ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var orderId = await OrderDesignAsync(
            member,
            shirt,
            Design(
                On(
                    shirt.BreastAreaId,
                    TextLayer(shirt.WhiteFoilId, scale: 0.0123, pathData: "M0 0H2000V3000H0Z")
                )
            )
        );
        var lineId = (await MyLinesAsync(member, orderId))[0].ClothingOrderLineId;

        var entries = await ZipEntriesAsync(await DownloadAsync(warden, lineId));

        var path = SvgOf(Assert.Single(entries).Value).Descendants(Svg + "path").Single();
        Assert.EndsWith("scale(0.0123)", (string?)path.Attribute("transform"));
    }

    [Fact]
    public async Task Should_DrawADashedBoxInThePrintLayer_When_TheCutLogosArtworkIsGone()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder =>
                WardenMemberAndShirt(builder)
                    .Roles(roles =>
                        roles.AddRoleWithHolder(
                            "loeschen",
                            "greta-loeschen",
                            "Löschen",
                            Warden,
                            FurriaPermissions.PersonsDelete
                        )
                    ),
            ct
        );
        var shirt = await PersonalisableShirtAsync(ctx, ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var logoId = await MyLogoAsync(member, "Stern");
        var orderId = await OrderDesignAsync(
            member,
            shirt,
            Design(On(shirt.BreastAreaId, LogoLayer(logoId, shirt.WhiteFoilId)))
        );
        var lineId = (await MyLinesAsync(member, orderId))[0].ClothingOrderLineId;
        var (erased, _) = await warden.DELETEAsync<
            DeletePersonById,
            DeletePersonByIdRequest,
            EmptyResponse
        >(
            new()
            {
                PersonId = ctx.Identity.People.IdOf(Member),
                Password = ApiTestFixture.SeededAccountPassword,
            }
        );
        Assert.Equal(HttpStatusCode.NoContent, erased.StatusCode);

        var entries = await ZipEntriesAsync(await DownloadAsync(warden, lineId));

        var sheet = SvgOf(Assert.Single(entries).Value);
        var layer = Assert.Single(sheet.Elements(Svg + "g"));
        Assert.Equal(PlotFile.PrintLayerId, (string?)layer.Attribute("id"));
        Assert.NotNull(layer.Descendants(Svg + "rect").Single().Attribute("stroke-dasharray"));
    }

    private static Task<HttpResponseMessage> DownloadAsync(HttpClient warden, int lineId) =>
        warden.GETAsync<GetClothingOrderLinePlotFiles, GetClothingOrderLinePlotFilesRequest>(
            new() { ClothingOrderLineId = lineId }
        );
}
