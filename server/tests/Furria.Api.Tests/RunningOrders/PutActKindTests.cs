using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.ActKinds;
using Furria.Tests.Common;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.RunningOrders.RunningOrderSeeds;
using static Furria.Api.Tests.RunningOrders.RunningOrderSteps;

namespace Furria.Api.Tests.RunningOrders;

[SeedsAliases]
public sealed class PutActKindTests : IClassFixture<ApiTestFixture>
{
    private const string Music = "musik";
    private const string DuplicateNameMessage = "Diese Art gibt es schon.";
    private const string GroupKindNameMessage = "Eine Gruppenart heißt schon so.";
    private const string ArchivedKindMessage = "Eine archivierte Art kann nicht bearbeitet werden.";
    private const string RenamedWithGroupKindMessage =
        "Eine Art aus einer Gruppenart wird mit der Gruppenart umbenannt.";

    private readonly ApiTestFixture _fixture;

    public PutActKindTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    private static Task<HttpResponseMessage> SaveKindAsync(
        HttpClient client,
        int actKindId,
        string name
    ) =>
        client.PUTAsync<PutActKind, PutActKindRequest>(
            new PutActKindRequest { ActKindId = actKindId, Name = name }
        );

    [Fact]
    public async Task Should_RenameTheOwnKind_When_APlannerRenamesIt()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(PlannerWithOwnActKinds(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var honour = ctx.Groups.ActKinds.IdOf(Honour);

        var response = await SaveKindAsync(planner, honour, "Ehrungen");

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx.Expected.ActKind(honour).ToHaveName("Ehrungen").AssertAsync(ct);
    }

    [Fact]
    public async Task Should_KeepTheGroupKindsActKind_When_ItsNameComesUnchanged()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(PlannerWithOwnActKinds(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var dance = ctx.Groups.ActKinds.IdOf(DanceKind);

        var response = await SaveKindAsync(planner, dance, "Tanz");

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx.Expected.ActKind(dance).ToHaveName("Tanz").AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_AGroupKindsActKindIsRenamed()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(PlannerWithOwnActKinds(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var dance = ctx.Groups.ActKinds.IdOf(DanceKind);

        var response = await SaveKindAsync(planner, dance, "Showtanz");

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        Assert.Equal(RenamedWithGroupKindMessage, await RefusalOfAsync(response));
        await ctx.Expected.ActKind(dance).ToHaveName("Tanz").AssertAsync(ct);
    }

    [Theory]
    [InlineData("tanz", GroupKindNameMessage)]
    [InlineData("Musik", DuplicateNameMessage)]
    public async Task Should_ReturnConflict_When_RenamedOntoARunningKind(
        string name,
        string refusal
    )
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            PlannerWithOwnActKinds(_fixture.Today)
                + (builder => builder.Groups(groups => groups.AddActKind(Music, "Musik"))),
            ct
        );
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var honour = ctx.Groups.ActKinds.IdOf(Honour);

        var response = await SaveKindAsync(planner, honour, name);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        Assert.Equal(refusal, await RefusalOfAsync(response));
        await ctx.Expected.ActKind(honour).ToHaveName("Ehrung").AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_TheKindIsArchived()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(PlannerWithOwnActKinds(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var retired = ctx.Groups.ActKinds.IdOf(RetiredKind);

        var response = await SaveKindAsync(planner, retired, "Gäste");

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        Assert.Equal(ArchivedKindMessage, await RefusalOfAsync(response));
        await ctx.Expected.ActKind(retired).ToHaveName("Gastauftritt").AssertAsync(ct);
    }
}
