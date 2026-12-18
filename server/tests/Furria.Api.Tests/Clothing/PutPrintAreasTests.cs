using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;
using static Furria.Api.Tests.Clothing.PrintSteps;

namespace Furria.Api.Tests.Clothing;

public sealed class PutPrintAreasTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public PutPrintAreasTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_KeepTheAreasInTheGivenOrder_When_TheWardenSavesThem()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenMemberAndShirt(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var shirtId = ctx.Clothing.Articles.IdOf(Shirt);

        var response = await PutAsync(
            warden,
            shirtId,
            Area(
                " Rücken oben ",
                PrintSide.Back,
                PrintPlacement.BackTop,
                0.25,
                0.15,
                0.5,
                0.1,
                300,
                80
            ),
            Area(
                "Brust links",
                PrintSide.Front,
                PrintPlacement.BreastLeft,
                0.55,
                0.2,
                0.15,
                0.15,
                100,
                100
            ),
            Area(
                "Ärmel links",
                PrintSide.Front,
                PrintPlacement.SleeveLeft,
                0,
                0.3,
                0.1,
                0.2,
                80,
                300
            )
        );

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx
            .Expected.PrintAreasOf(shirtId)
            .ToBe(
                (
                    "Rücken oben",
                    PrintSide.Back,
                    PrintPlacement.BackTop,
                    0.25,
                    0.15,
                    0.5,
                    0.1,
                    300,
                    80
                ),
                (
                    "Brust links",
                    PrintSide.Front,
                    PrintPlacement.BreastLeft,
                    0.55,
                    0.2,
                    0.15,
                    0.15,
                    100,
                    100
                ),
                (
                    "Ärmel links",
                    PrintSide.Front,
                    PrintPlacement.SleeveLeft,
                    0,
                    0.3,
                    0.1,
                    0.2,
                    80,
                    300
                )
            )
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_KeepTheAreaOfAPlacementAndDropTheMissingOnes_When_TheWardenSavesAgain()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenMemberAndShirt(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var shirtId = ctx.Clothing.Articles.IdOf(Shirt);
        await PrintAreasAsync(
            warden,
            shirtId,
            Area("Brust links", PrintSide.Front, PrintPlacement.BreastLeft),
            Area("Rücken oben", PrintSide.Back, PrintPlacement.BackTop)
        );
        var breastId = await AreaIdAsync(warden, shirtId, PrintPlacement.BreastLeft);

        await PutAsync(
            warden,
            shirtId,
            Area("Brust links groß", PrintSide.Front, PrintPlacement.BreastLeft, maxWidthMm: 120)
        );

        await ctx
            .Expected.PrintAreasOf(shirtId)
            .ToBe(
                (
                    "Brust links groß",
                    PrintSide.Front,
                    PrintPlacement.BreastLeft,
                    0.1,
                    0.1,
                    0.2,
                    0.1,
                    120,
                    80
                )
            )
            .PrintAreasOf(shirtId)
            .ToKeepAreaAt(PrintPlacement.BreastLeft, breastId)
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_TheArticleIsNotPersonalisable()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder => WardenAndMember(builder).Clothing(clothing => HoodieInBlackAndRed(clothing)),
            ct
        );
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var hoodieId = ctx.Clothing.Articles.IdOf(Hoodie);

        var response = await PutAsync(
            warden,
            hoodieId,
            Area("Brust links", PrintSide.Front, PrintPlacement.BreastLeft)
        );

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        await ctx.Expected.PrintAreasOf(hoodieId).ToBeEmpty().AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnBadRequest_When_APlacementSitsOnTheWrongSide()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenMemberAndShirt(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);

        var response = await PutAsync(
            warden,
            ctx.Clothing.Articles.IdOf(Shirt),
            Area("Rücken oben", PrintSide.Front, PrintPlacement.BackTop)
        );

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Theory]
    [InlineData(0.9, 0.1, 0.2, 0.1, 100)]
    [InlineData(0.1, 0.1, 0, 0.1, 100)]
    [InlineData(0.1, 0.1, 0.2, 0.1, 601)]
    [InlineData(0.1, 0.1, 0.2, 0.1, 9)]
    public async Task Should_ReturnBadRequest_When_TheRectangleOrMaximumSizeIsOutOfBounds(
        double left,
        double top,
        double width,
        double height,
        int maxWidthMm
    )
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenMemberAndShirt(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);

        var response = await PutAsync(
            warden,
            ctx.Clothing.Articles.IdOf(Shirt),
            Area(
                "Brust links",
                PrintSide.Front,
                PrintPlacement.BreastLeft,
                left,
                top,
                width,
                height,
                maxWidthMm
            )
        );

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnBadRequest_When_APlacementComesTwice()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenMemberAndShirt(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);

        var response = await PutAsync(
            warden,
            ctx.Clothing.Articles.IdOf(Shirt),
            Area("Brust links", PrintSide.Front, PrintPlacement.BreastLeft),
            Area("Brust links klein", PrintSide.Front, PrintPlacement.BreastLeft)
        );

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_TheArticleIsArchived()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder =>
                WardenAndMember(builder)
                    .Clothing(clothing =>
                        clothing.AddClothingArticle(
                            Shirt,
                            "Vereinsshirt",
                            isPersonalisable: true,
                            archivedAt: _fixture.TimeProvider.GetUtcNow().AddDays(-1)
                        )
                    ),
            ct
        );
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);

        var response = await PutAsync(
            warden,
            ctx.Clothing.Articles.IdOf(Shirt),
            Area("Brust links", PrintSide.Front, PrintPlacement.BreastLeft)
        );

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
    }

    private static Task<HttpResponseMessage> PutAsync(
        HttpClient warden,
        int articleId,
        params PrintAreaDataDto[] areas
    ) =>
        warden.PUTAsync<PutPrintAreas, PutPrintAreasRequest>(
            new() { ClothingArticleId = articleId, Areas = areas }
        );

    private static async Task<int> AreaIdAsync(
        HttpClient warden,
        int articleId,
        PrintPlacement placement
    )
    {
        var (_, article) = await warden.GETAsync<
            GetManagedClothingArticleById,
            GetManagedClothingArticleByIdRequest,
            GetManagedClothingArticleByIdResponse
        >(new() { ClothingArticleId = articleId });
        return article.PrintAreas.Single(area => area.Placement == placement).PrintAreaId;
    }
}
