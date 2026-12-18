using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;
using static Furria.Api.Tests.Clothing.PrintSteps;

namespace Furria.Api.Tests.Clothing;

public sealed class GetMyPrintLogosTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public GetMyPrintLogosTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_ShowHerOwnLogosFirstThenHerGroupsLogos_When_AMemberOpensHerLogos()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder => WithGuardAdmin(WardenAndMember(builder)),
            ct
        );
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var other = await ctx.Identity.ClientForAsync(SecondMember, ct);
        var crest = await GroupLogoAsync(warden, ctx.Groups.Groups.IdOf(Guard), "Gardewappen");
        await GroupLogoAsync(warden, ctx.Groups.Groups.IdOf(Council), "Elferratskappe");
        var mine = await MyLogoAsync(member, "Mein Stern");
        var dropped = await MyLogoAsync(member, "Alter Stern");
        await MyLogoAsync(other, "Jonas' Logo");
        await member.DELETEAsync<DeleteMyPrintLogo, DeleteMyPrintLogoRequest>(
            new() { PrintLogoId = dropped }
        );

        var (response, result) = await member.GETAsync<GetMyPrintLogos, GetMyPrintLogosResponse>();

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(
            [(mine, "Mein Stern", true), (crest, "Gardewappen", false)],
            result.Logos.Select(logo => (logo.PrintLogoId, logo.Name, logo.IsMine))
        );
    }

    [Fact]
    public async Task Should_ShowHerPhotoLogoAsPending_When_ItsImageHasNotArrived()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var pending = await MyLogoAsync(member, "Mein Foto", PrintLogoKind.Raster);

        var (_, result) = await member.GETAsync<GetMyPrintLogos, GetMyPrintLogosResponse>();

        Assert.Equal(
            [(pending, true, true)],
            result.Logos.Select(logo => (logo.PrintLogoId, logo.IsMine, logo.IsPending))
        );
    }
}
