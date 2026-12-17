using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;
using static Furria.Api.Tests.Clothing.PrintSteps;

namespace Furria.Api.Tests.Clothing;

public sealed class DeleteClubPrintLogoTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public DeleteClubPrintLogoTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_KeepTheLogo_When_ATemplateUsesIt()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var gold = await FoilAsync(warden, "Gold");
        var crest = await ClubLogoAsync(warden, "Vereinswappen");
        await TemplateAsync(
            warden,
            "Wappen",
            [FixedLogoSlot(PrintPlacement.BreastLeft, gold, crest)]
        );

        var response = await DeleteAsync(warden, crest);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        await ctx.Expected.PrintLogo(crest).ToBeShown().AssertAsync(ct);
    }

    [Fact]
    public async Task Should_TakeTheLogoOffTheList_When_NoTemplateUsesIt()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var crest = await ClubLogoAsync(warden, "Vereinswappen");
        var old = await ClubLogoAsync(warden, "Altes Wappen");

        var response = await DeleteAsync(warden, old);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        var (_, result) = await warden.GETAsync<GetClubPrintLogos, GetClubPrintLogosResponse>();
        Assert.Equal([crest], result.Logos.Select(logo => logo.PrintLogoId));
    }

    [Fact]
    public async Task Should_ReturnNotFound_When_TheLogoBelongsToAGroup()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var groupLogo = await GroupLogoAsync(warden, ctx.Groups.Groups.IdOf(Guard), "Garde");

        var response = await DeleteAsync(warden, groupLogo);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    private static Task<HttpResponseMessage> DeleteAsync(HttpClient warden, int printLogoId) =>
        warden.DELETEAsync<DeleteClubPrintLogo, DeleteClubPrintLogoRequest>(
            new() { PrintLogoId = printLogoId }
        );
}
