using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Acts;
using Furria.Core.RunningOrders;
using Furria.Tests.Common;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.RunningOrders.RunningOrderSeeds;
using static Furria.Api.Tests.RunningOrders.RunningOrderSteps;
using static Furria.Api.Tests.Studio.StudioSeeds;
using static Furria.Api.Tests.Studio.StudioSteps;

namespace Furria.Api.Tests.RunningOrders;

[SeedsAliases]
public sealed class PostActTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public PostActTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Theory]
    [InlineData(Garde, RunningSessionYear)]
    [InlineData(null, null)]
    public async Task Should_FileTheActUnderTheRelevantSession_When_ItHasAGroupAndNoneIsNamed(
        string? groupAlias,
        int? expectedSessionYear
    )
    {
        var ct = TestContext.Current.CancellationToken;

        await _fixture.AtInstantAsync(
            InTheRunningSession,
            async () =>
            {
                var ctx = await _fixture.BuildAsync(PlannerWithGala(_fixture.Today), ct);
                var client = await ctx.Identity.ClientForAsync(Planner, ct);
                int? groupId = groupAlias is null ? null : ctx.Groups.Groups.IdOf(groupAlias);

                var actId = await CreateActAsync(client, "Auftritt", groupId);

                await ctx
                    .Expected.Act(actId)
                    .ToBelongToSession(expectedSessionYear)
                    .AssertAsync(ct);
            }
        );
    }

    [Fact]
    public async Task Should_GiveTheActItsGroupKind_When_ItBelongsToAGroup()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(PlannerWithOwnActKinds(_fixture.Today), ct);
        var client = await ctx.Identity.ClientForAsync(Planner, ct);

        var actId = await CreateActAsync(
            client,
            "Gardetanz",
            ctx.Groups.Groups.IdOf(Garde),
            ctx.Groups.ActKinds.IdOf(Honour)
        );

        await ctx
            .Expected.Act(actId)
            .ToHaveActKind(ctx.Groups.ActKinds.IdOf(DanceKind))
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_KeepTheChosenKind_When_TheActHasNoGroup()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(PlannerWithOwnActKinds(_fixture.Today), ct);
        var client = await ctx.Identity.ClientForAsync(Planner, ct);
        var honour = ctx.Groups.ActKinds.IdOf(Honour);

        var actId = await CreateActAsync(client, "Ordensverleihung", actKindId: honour);

        await ctx
            .Expected.Act(actId)
            .ToHaveActKind(honour)
            .Act(actId)
            .ToBelongToSession(null)
            .AssertAsync(ct);
    }

    [Theory]
    [InlineData(RetiredKind, "Eine archivierte Art lässt sich keinem Auftritt zuordnen.")]
    [InlineData(null, "Diese Art gibt es nicht.")]
    public async Task Should_RefuseTheKind_When_TheActHasNoGroupAndTheKindIsNotRunning(
        string? actKindAlias,
        string message
    )
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(PlannerWithOwnActKinds(_fixture.Today), ct);
        var client = await ctx.Identity.ClientForAsync(Planner, ct);
        var actKindId = actKindAlias is null
            ? int.MaxValue
            : ctx.Groups.ActKinds.IdOf(actKindAlias);

        var (response, _) = await PostAsync(client, "Ehrung", null, [], actKindId);

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
        Assert.Equal(message, await RefusalOfAsync(response));
    }

    [Fact]
    public async Task Should_RefuseTheSession_When_TheActHasNoGroup()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(PlannerWithGala(_fixture.Today), ct);
        var client = await ctx.Identity.ClientForAsync(Planner, ct);

        var (response, _) = await client.POSTAsync<PostAct, PostActRequest, PostActResponse>(
            new()
            {
                Name = "Einmarsch",
                GroupId = null,
                ActKindId = null,
                SessionYear = RunningSessionYear,
                Wishes = [],
                SpotHolderIds = [],
            }
        );

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
        Assert.Equal("Ein Ablaufpunkt gehört zu keiner Session.", await RefusalOfAsync(response));
    }

    [Fact]
    public async Task Should_FileTheDanceUnderTheComingSession_When_ItIsCreatedAfterAshWednesday()
    {
        var ct = TestContext.Current.CancellationToken;

        await _fixture.AtInstantAsync(
            AfterItsAshWednesday,
            async () =>
            {
                var ctx = await _fixture.BuildAsync(PlannerWithGala(_fixture.Today), ct);
                var client = await ctx.Identity.ClientForAsync(Planner, ct);

                var actId = await CreateActAsync(
                    client,
                    "Gardetanz",
                    ctx.Groups.Groups.IdOf(Garde)
                );

                await ctx
                    .Expected.Act(actId)
                    .ToBelongToSession(RunningSessionYear + 1)
                    .AssertAsync(ct);
            }
        );
    }

    [Fact]
    public async Task Should_RefuseTheAct_When_ItsGroupIsArchived()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(PlannerWithGala(_fixture.Today), ct);
        var client = await ctx.Identity.ClientForAsync(Planner, ct);

        var (response, _) = await PostAsync(
            client,
            "Alter Tanz",
            ctx.Groups.Groups.IdOf(ArchivedGroup),
            []
        );

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
        Assert.Equal(
            "Eine archivierte Gruppe lässt sich keinem Auftritt zuordnen.",
            await RefusalOfAsync(response)
        );
    }

    [Fact]
    public async Task Should_RefuseTheAct_When_AWishIsAboutTwoActs()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(PlannerWithGala(_fixture.Today), ct);
        var client = await ctx.Identity.ClientForAsync(Planner, ct);

        var (response, _) = await PostAsync(
            client,
            "Tanz",
            null,
            [Wish(RunningOrderRuleKind.Apart, RuleStrength.Must)]
        );

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
    }

    [Theory]
    [InlineData(Elferrat)]
    [InlineData(null)]
    public async Task Should_ReturnForbidden_When_AGroupAdminCreatesAnActOutsideHisGroups(
        string? groupAlias
    )
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(PlannerWithGardeAdmin(_fixture.Today), ct);
        var admin = await ctx.Identity.ClientForAsync(GardeAdmin, ct);
        int? groupId = groupAlias is null ? null : ctx.Groups.Groups.IdOf(groupAlias);

        var (response, _) = await PostAsync(admin, "Fremder Auftritt", groupId, []);

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnForbidden_When_AGroupAdminCreatesAnActWithWishes()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(PlannerWithGardeAdmin(_fixture.Today), ct);
        var admin = await ctx.Identity.ClientForAsync(GardeAdmin, ct);
        var gardeId = ctx.Groups.Groups.IdOf(Garde);

        var (response, _) = await PostAsync(
            admin,
            "Gardetanz",
            gardeId,
            [Wish(RunningOrderRuleKind.First, RuleStrength.Must)]
        );

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Theory]
    [InlineData(Garde, HttpStatusCode.OK)]
    [InlineData(Elferrat, HttpStatusCode.Forbidden)]
    [InlineData(null, HttpStatusCode.Forbidden)]
    public async Task Should_CreateOnlyActsOfGroupsWithARehearsalRoom_When_TheCreatorMayEditEveryGroupsDances(
        string? groupAlias,
        HttpStatusCode expected
    )
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(GardeWithDanceEditor(_fixture.Today), ct);
        var clara = await ctx.Identity.ClientForAsync(Clara, ct);
        int? groupId = groupAlias is null ? null : ctx.Groups.Groups.IdOf(groupAlias);

        var (response, _) = await clara.POSTAsync<PostAct, PostActRequest, PostActResponse>(
            new()
            {
                Name = "Gardetanz",
                GroupId = groupId,
                ActKindId = null,
                SessionYear = null,
                Wishes = [],
                SpotHolderIds = [],
            }
        );

        Assert.Equal(expected, response.StatusCode);
    }

    [Fact]
    public async Task Should_GiveTheSpotsInTapOrder_When_TheDanceIsCreatedWithSpotHolders()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(PlannerWithGardeAdmin(_fixture.Today), ct);
        var admin = await ctx.Identity.ClientForAsync(GardeAdmin, ct);
        var ben = ctx.Identity.People.IdOf(Ben);
        var anna = ctx.Identity.People.IdOf(Anna);

        var actId = await CreateActAsync(
            admin,
            "Gardetanz",
            ctx.Groups.Groups.IdOf(Garde),
            spotHolderIds: [ben, anna]
        );

        var studio = (await StudioOfAsync(admin, actId)).Studio!;
        Assert.Equal(
            [(1, ben), (2, anna)],
            studio.Spots.Select(spot => (spot.Number, spot.Person!.PersonId))
        );
    }

    [Theory]
    [InlineData(Garde, Clara)]
    [InlineData(null, Anna)]
    public async Task Should_RefuseTheDance_When_ASpotHolderIsNotInItsGroup(
        string? groupAlias,
        string holderAlias
    )
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(PlannerWithGala(_fixture.Today), ct);
        var client = await ctx.Identity.ClientForAsync(Planner, ct);
        int? groupId = groupAlias is null ? null : ctx.Groups.Groups.IdOf(groupAlias);

        var (response, _) = await PostDanceAsync(
            client,
            groupId,
            [ctx.Identity.People.IdOf(Ben), ctx.Identity.People.IdOf(holderAlias)]
        );

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
    }

    [Fact]
    public async Task Should_RejectTheDance_When_APersonIsNamedForTwoSpots()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(PlannerWithGala(_fixture.Today), ct);
        var client = await ctx.Identity.ClientForAsync(Planner, ct);
        var anna = ctx.Identity.People.IdOf(Anna);

        var (response, _) = await PostDanceAsync(
            client,
            ctx.Groups.Groups.IdOf(Garde),
            [anna, ctx.Identity.People.IdOf(Ben), anna]
        );

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    private static Task<TestResult<PostActResponse>> PostDanceAsync(
        HttpClient client,
        int? groupId,
        IReadOnlyList<int> spotHolderIds
    ) =>
        client.POSTAsync<PostAct, PostActRequest, PostActResponse>(
            new()
            {
                Name = "Gardetanz",
                GroupId = groupId,
                ActKindId = null,
                SessionYear = null,
                Wishes = [],
                SpotHolderIds = spotHolderIds,
            }
        );

    private static Task<TestResult<PostActResponse>> PostAsync(
        HttpClient client,
        string name,
        int? groupId,
        IReadOnlyList<ActWishDataDto> wishes,
        int? actKindId = null
    ) =>
        client.POSTAsync<PostAct, PostActRequest, PostActResponse>(
            new()
            {
                Name = name,
                GroupId = groupId,
                ActKindId = actKindId,
                SessionYear = null,
                Wishes = wishes,
                SpotHolderIds = [],
            }
        );
}
