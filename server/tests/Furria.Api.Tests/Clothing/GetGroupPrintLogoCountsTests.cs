using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;
using static Furria.Api.Tests.Clothing.PrintSteps;

namespace Furria.Api.Tests.Clothing;

public sealed class GetGroupPrintLogoCountsTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public GetGroupPrintLogoCountsTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_CountTheKeptLogosPerGroup_When_TheWardenOpensTheGroupLogos()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var guard = ctx.Groups.Groups.IdOf(Guard);
        var council = ctx.Groups.Groups.IdOf(Council);
        await GroupLogoAsync(warden, guard, "Gardewappen");
        await GroupLogoAsync(warden, guard, "Gardefoto", Furria.Core.Clothing.PrintLogoKind.Raster);
        var hidden = await GroupLogoAsync(warden, council, "Alte Kappe");
        await warden.DELETEAsync<DeleteGroupPrintLogo, DeleteGroupPrintLogoRequest>(
            new() { GroupId = council, PrintLogoId = hidden }
        );

        var (response, result) = await warden.GETAsync<
            GetGroupPrintLogoCounts,
            GetGroupPrintLogoCountsResponse
        >();

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal([(guard, 2)], result.Groups.Select(group => (group.GroupId, group.LogoCount)));
    }
}
