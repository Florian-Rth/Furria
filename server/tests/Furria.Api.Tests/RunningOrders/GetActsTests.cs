using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Acts;
using Furria.Api.Endpoints.Groups;
using Furria.Core.RunningOrders;
using Furria.Tests.Common;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.RunningOrders.RunningOrderSeeds;
using static Furria.Api.Tests.RunningOrders.RunningOrderSteps;
using static Furria.Api.Tests.Studio.StudioSeeds;

namespace Furria.Api.Tests.RunningOrders;

[SeedsAliases]
public sealed class GetActsTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public GetActsTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_CastTodaysGroupMembers_When_TheActBelongsToAGroup()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(PlannerWithGala(_fixture.Today), ct);
        var client = await ctx.Identity.ClientForAsync(Planner, ct);
        await CreateActAsync(
            client,
            "Gardetanz",
            ctx.Groups.Groups.IdOf(Garde),
            wishes: [Wish(RunningOrderRuleKind.Early, RuleStrength.Prefer)]
        );

        var (response, result) = await client.GETAsync<GetActs, GetActsRequest, GetActsResponse>(
            new()
        );

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var act = Assert.Single(result.Acts);
        Assert.Equal("Tanzgarde", act.Group?.Name);
        Assert.Equal(["Anna", "Ben"], act.Cast.Select(person => person.FirstName));
        Assert.Equal(
            [(RunningOrderRuleKind.Early, RuleStrength.Prefer)],
            act.Wishes.Select(wish => (wish.Kind, wish.Strength))
        );
    }

    [Fact]
    public async Task Should_SayWhichActsHaveARehearsalRoom_When_ThePlannerListsThem()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(PlannerWithGardeAdmin(_fixture.Today), ct);
        var client = await ctx.Identity.ClientForAsync(Planner, ct);
        await CreateActAsync(client, "Gardetanz", ctx.Groups.Groups.IdOf(Garde));
        await CreateActAsync(client, "Elferratstanz", ctx.Groups.Groups.IdOf(Elferrat));
        await CreateActAsync(client, "Einmarsch");

        var (_, result) = await client.GETAsync<GetActs, GetActsRequest, GetActsResponse>(new());

        Assert.Equal(
            [("Einmarsch", false), ("Elferratstanz", false), ("Gardetanz", true)],
            result.Acts.Select(act => (act.Name, act.HasRehearsalRoom))
        );
    }

    [Fact]
    public async Task Should_ShowTheActsOfGroupsWithARehearsalRoom_When_TheViewerMayEditEveryGroupsDances()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(GardeWithDanceEditor(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        await CreateActAsync(planner, "Büttenrede", ctx.Groups.Groups.IdOf(Garde));
        await CreateActAsync(planner, "Elferratstanz", ctx.Groups.Groups.IdOf(Elferrat));
        await CreateActAsync(planner, "Einmarsch");
        var clara = await ctx.Identity.ClientForAsync(Clara, ct);

        var (_, result) = await clara.GETAsync<GetActs, GetActsRequest, GetActsResponse>(new());

        Assert.Equal(["Büttenrede"], result.Acts.Select(act => act.Name));
    }

    [Fact]
    public async Task Should_LeaveOutTheAct_When_ItsGroupBecameAManagementGroup()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(PlannerWithGala(_fixture.Today), ct);
        var client = await ctx.Identity.ClientForAsync(Planner, ct);
        var garde = ctx.Groups.Groups.IdOf(Garde);
        await CreateActAsync(client, "Gardetanz", garde);
        await CreateActAsync(client, "Einmarsch");
        var manager = await ctx.Identity.ManagingLoginClientAsync(ct);
        var switchedOff = await manager.PUTAsync<PutGroupInfo, PutGroupInfoRequest>(
            new()
            {
                GroupId = garde,
                Description = "",
                IsRecruiting = false,
                GroupKindId = null,
                FoundedYear = null,
                Tone = null,
                Icon = null,
                IsManagementGroup = true,
            }
        );
        switchedOff.EnsureSuccessStatusCode();

        var (response, result) = await client.GETAsync<GetActs, GetActsRequest, GetActsResponse>(
            new()
        );

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var act = Assert.Single(result.Acts);
        Assert.Equal("Einmarsch", act.Name);
    }

    [Fact]
    public async Task Should_ListOnlyTheActsOfHisGroups_When_AGroupAdminAsks()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(PlannerWithGardeAdmin(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var groups = ctx.Groups.Groups;
        await CreateActAsync(planner, "Gardetanz", groups.IdOf(Garde));
        await CreateActAsync(planner, "Elferratsmarsch", groups.IdOf(Elferrat));
        await CreateActAsync(planner, "Tombola");
        var admin = await ctx.Identity.ClientForAsync(GardeAdmin, ct);

        var (response, result) = await admin.GETAsync<GetActs, GetActsRequest, GetActsResponse>(
            new()
        );

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(["Gardetanz"], result.Acts.Select(act => act.Name));
    }

    [Fact]
    public async Task Should_ListTheGroupsThatMayAppear_When_APlannerAsks()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            PlannerWithGardeAdmin(_fixture.Today) + WithManagementGroup,
            ct
        );
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var admin = await ctx.Identity.ClientForAsync(GardeAdmin, ct);

        var (_, planned) = await planner.GETAsync<GetActs, GetActsRequest, GetActsResponse>(new());
        var (_, administered) = await admin.GETAsync<GetActs, GetActsRequest, GetActsResponse>(
            new()
        );

        Assert.Equal(
            [
                (ctx.Groups.Groups.IdOf(Elferrat), "Elferrat"),
                (ctx.Groups.Groups.IdOf(Garde), "Tanzgarde"),
            ],
            planned.Groups.Select(group => (group.GroupId, group.Name))
        );
        Assert.Empty(administered.Groups);
    }
}
