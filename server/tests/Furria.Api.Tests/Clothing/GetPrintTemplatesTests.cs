using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;
using static Furria.Api.Tests.Clothing.PrintSteps;

namespace Furria.Api.Tests.Clothing;

public sealed class GetPrintTemplatesTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public GetPrintTemplatesTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_ListEveryTemplateWithItsSlotsInOrder_When_TheWardenOpensTheTemplates()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var gold = await FoilAsync(warden, "Gold");
        var jersey = await TemplateAsync(
            warden,
            "Trikot",
            [NumberSlot(PrintPlacement.BackCenter, gold), TextSlot(PrintPlacement.BackTop, gold)],
            sortOrder: 2
        );
        var crest = await TemplateAsync(
            warden,
            "Wappen",
            [LogoSlot(PrintPlacement.BreastLeft, gold)],
            isActive: false,
            sortOrder: 1
        );

        var (response, result) = await warden.GETAsync<
            GetPrintTemplates,
            GetPrintTemplatesResponse
        >();

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(
            [(crest, "Wappen", false), (jersey, "Trikot", true)],
            result.Templates.Select(template =>
                (template.PrintTemplateId, template.Name, template.IsActive)
            )
        );
        Assert.Equal(
            [PrintPlacement.BackCenter, PrintPlacement.BackTop],
            result.Templates[1].Slots.Select(slot => slot.Placement)
        );
    }

    [Fact]
    public async Task Should_NameTheFirstArticleForEachPlacement_When_TheWardenOpensTheTemplates()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenMemberAndShirt(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        await PrintAreasAsync(
            warden,
            ctx.Clothing.Articles.IdOf(Shirt),
            Area(
                "Rücken",
                PrintSide.Back,
                PrintPlacement.BackCenter,
                maxWidthMm: 300,
                maxHeightMm: 400
            )
        );

        var (_, result) = await warden.GETAsync<GetPrintTemplates, GetPrintTemplatesResponse>();

        Assert.Equal(
            [(PrintPlacement.BackCenter, "Vereinsshirt", "#C8102E", 300, 400)],
            result.ReferenceAreas.Select(area =>
                (
                    area.Placement,
                    area.ArticleName,
                    area.ColourHex ?? "",
                    area.MaxWidthMm,
                    area.MaxHeightMm
                )
            )
        );
    }
}
