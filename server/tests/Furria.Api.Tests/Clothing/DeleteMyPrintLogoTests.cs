using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;
using static Furria.Api.Tests.Clothing.PrintSteps;

namespace Furria.Api.Tests.Clothing;

public sealed class DeleteMyPrintLogoTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public DeleteMyPrintLogoTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_HideTheLogo_When_SheDeletesHerOwn()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var mine = await MyLogoAsync(member, "Mein Stern");

        var response = await member.DELETEAsync<DeleteMyPrintLogo, DeleteMyPrintLogoRequest>(
            new() { PrintLogoId = mine }
        );

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx
            .Expected.PrintLogo(mine)
            .ToBeHiddenAt(_fixture.TimeProvider.GetUtcNow())
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnNotFound_When_TheLogoIsSomeoneElses()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var other = await ctx.Identity.ClientForAsync(SecondMember, ct);
        var theirs = await MyLogoAsync(other, "Jonas' Logo");

        var response = await member.DELETEAsync<DeleteMyPrintLogo, DeleteMyPrintLogoRequest>(
            new() { PrintLogoId = theirs }
        );

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        await ctx.Expected.PrintLogo(theirs).ToBeShown().AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnNotFound_When_TheLogoIsHerGroupsLogo()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var crest = await GroupLogoAsync(warden, ctx.Groups.Groups.IdOf(Guard), "Gardewappen");

        var response = await member.DELETEAsync<DeleteMyPrintLogo, DeleteMyPrintLogoRequest>(
            new() { PrintLogoId = crest }
        );

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    private Task<SeededContext> BuildAsync(CancellationToken ct) =>
        _fixture.BuildAsync(builder => WithSecondMember(WardenAndMember(builder)), ct);
}
