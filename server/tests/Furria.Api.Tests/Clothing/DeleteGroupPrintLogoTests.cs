using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;
using static Furria.Api.Tests.Clothing.PrintSteps;

namespace Furria.Api.Tests.Clothing;

public sealed class DeleteGroupPrintLogoTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public DeleteGroupPrintLogoTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_HideTheLogo_When_TheGroupAdminDeletesIt()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);
        var admin = await ctx.Identity.ClientForAsync(SecondMember, ct);
        var guardId = ctx.Groups.Groups.IdOf(Guard);
        var crest = await GroupLogoAsync(admin, guardId, "Gardewappen");

        var response = await DeleteAsync(admin, guardId, crest);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx
            .Expected.PrintLogo(crest)
            .ToBeHiddenAt(_fixture.TimeProvider.GetUtcNow())
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnNotFound_When_TheLogoBelongsToAnotherGroup()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var admin = await ctx.Identity.ClientForAsync(SecondMember, ct);
        var cap = await GroupLogoAsync(warden, ctx.Groups.Groups.IdOf(Council), "Kappe");

        var response = await DeleteAsync(admin, ctx.Groups.Groups.IdOf(Guard), cap);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        await ctx.Expected.PrintLogo(cap).ToBeShown().AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnForbidden_When_TheCallerIsNoAdminOfTheGroup()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var admin = await ctx.Identity.ClientForAsync(SecondMember, ct);
        var councilId = ctx.Groups.Groups.IdOf(Council);
        var cap = await GroupLogoAsync(warden, councilId, "Kappe");

        var response = await DeleteAsync(admin, councilId, cap);

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
        await ctx.Expected.PrintLogo(cap).ToBeShown().AssertAsync(ct);
    }

    private static Task<HttpResponseMessage> DeleteAsync(
        HttpClient client,
        int groupId,
        int printLogoId
    ) =>
        client.DELETEAsync<DeleteGroupPrintLogo, DeleteGroupPrintLogoRequest>(
            new() { GroupId = groupId, PrintLogoId = printLogoId }
        );

    private Task<SeededContext> BuildAsync(CancellationToken ct) =>
        _fixture.BuildAsync(builder => WithGuardAdmin(WardenAndMember(builder)), ct);
}
