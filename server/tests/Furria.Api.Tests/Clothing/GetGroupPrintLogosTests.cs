using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Api.Endpoints.Groups;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;
using static Furria.Api.Tests.Clothing.PrintSteps;

namespace Furria.Api.Tests.Clothing;

public sealed class GetGroupPrintLogosTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public GetGroupPrintLogosTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_ShowOnlyHerGroupsShownLogos_When_AGroupAdminAsksForHerGroup()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var admin = await ctx.Identity.ClientForAsync(SecondMember, ct);
        var guardId = ctx.Groups.Groups.IdOf(Guard);
        var crest = await GroupLogoAsync(admin, guardId, "Gardewappen");
        var hidden = await GroupLogoAsync(admin, guardId, "Altes Wappen");
        await GroupLogoAsync(warden, ctx.Groups.Groups.IdOf(Council), "Elferratskappe");
        await admin.DELETEAsync<DeleteGroupPrintLogo, DeleteGroupPrintLogoRequest>(
            new() { GroupId = guardId, PrintLogoId = hidden }
        );

        var (response, result) = await ReadAsync(admin, guardId);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(
            [(crest, "Gardewappen", "Garde")],
            result.Logos.Select(logo => (logo.PrintLogoId, logo.Name, logo.OwnerGroup!.Name))
        );
    }

    [Fact]
    public async Task Should_ShowEveryGroupsLogos_When_TheWardenAsksWithoutAGroup()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        await GroupLogoAsync(warden, ctx.Groups.Groups.IdOf(Guard), "Gardewappen");
        await GroupLogoAsync(warden, ctx.Groups.Groups.IdOf(Council), "Elferratskappe");

        var (response, result) = await ReadAsync(warden, null);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(["Elferratskappe", "Gardewappen"], result.Logos.Select(logo => logo.Name));
    }

    [Fact]
    public async Task Should_LeaveOutTheLogosOfArchivedGroups_When_TheWardenAsksWithoutAGroup()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var guardId = ctx.Groups.Groups.IdOf(Guard);
        await GroupLogoAsync(warden, guardId, "Gardewappen");
        await GroupLogoAsync(warden, ctx.Groups.Groups.IdOf(Council), "Elferratskappe");
        var managing = await ctx.Identity.ManagingLoginClientAsync(ct);
        await managing.POSTAsync<ArchiveGroup, ArchiveGroupRequest>(new() { GroupId = guardId });

        var (_, result) = await ReadAsync(warden, null);

        Assert.Equal(["Elferratskappe"], result.Logos.Select(logo => logo.Name));
    }

    [Fact]
    public async Task Should_ReturnForbidden_When_AGroupAdminAsksForEveryGroup()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);
        var admin = await ctx.Identity.ClientForAsync(SecondMember, ct);

        var (response, _) = await ReadAsync(admin, null);

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnForbidden_When_AMemberOfTheGroupWhoIsNoAdminAsks()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);

        var (response, _) = await ReadAsync(member, ctx.Groups.Groups.IdOf(Guard));

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    private static Task<TestResult<GetGroupPrintLogosResponse>> ReadAsync(
        HttpClient client,
        int? groupId
    ) =>
        client.GETAsync<GetGroupPrintLogos, GetGroupPrintLogosRequest, GetGroupPrintLogosResponse>(
            new() { GroupId = groupId }
        );

    private Task<SeededContext> BuildAsync(CancellationToken ct) =>
        _fixture.BuildAsync(builder => WithGuardAdmin(WardenAndMember(builder)), ct);
}
