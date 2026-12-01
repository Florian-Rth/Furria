using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.ActKinds;
using Furria.Core.RunningOrders;
using Furria.Tests.Common;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.RunningOrders.RunningOrderSeeds;
using static Furria.Api.Tests.RunningOrders.RunningOrderSteps;

namespace Furria.Api.Tests.RunningOrders;

[SeedsAliases]
public sealed class PostActKindTests : IClassFixture<ApiTestFixture>
{
    private const string DuplicateNameMessage = "Diese Art gibt es schon.";
    private const string GroupKindNameMessage = "Eine Gruppenart heißt schon so.";

    private readonly ApiTestFixture _fixture;

    public PostActKindTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    private static Task<TestResult<PostActKindResponse>> AddKindAsync(
        HttpClient client,
        string name,
        RuleStrength? spread = null
    ) =>
        client.POSTAsync<PostActKind, PostActKindRequest, PostActKindResponse>(
            new PostActKindRequest { Name = name, Spread = spread }
        );

    [Fact]
    public async Task Should_AddAnOwnKind_When_APlannerNamesIt()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(PlannerWithOwnActKinds(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);

        var (response, result) = await AddKindAsync(planner, "Musikbeitrag", RuleStrength.Prefer);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        await ctx
            .Expected.ActKind(result.ActKindId)
            .ToHaveName("Musikbeitrag")
            .ActKind(result.ActKindId)
            .ToBeOwn()
            .ActKind(result.ActKindId)
            .ToHaveSpread(RuleStrength.Prefer)
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_AddTheKind_When_OnlyAnArchivedKindCarriesTheName()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(PlannerWithOwnActKinds(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);

        var (response, result) = await AddKindAsync(planner, "Gastauftritt");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        await ctx.Expected.ActKind(result.ActKindId).ToBeArchivedOn(null).AssertAsync(ct);
    }

    [Theory]
    [InlineData("tanz", GroupKindNameMessage)]
    [InlineData("EHRUNG", DuplicateNameMessage)]
    public async Task Should_ReturnConflict_When_ARunningKindCarriesTheName(
        string name,
        string refusal
    )
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(PlannerWithOwnActKinds(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);

        var (response, _) = await AddKindAsync(planner, name);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        Assert.Equal(refusal, await RefusalOfAsync(response));
    }
}
