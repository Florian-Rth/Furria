using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.ActKinds;
using Furria.Api.Endpoints.Acts;
using Furria.Core.RunningOrders;
using Furria.Tests.Common;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.RunningOrders.RunningOrderSeeds;
using static Furria.Api.Tests.RunningOrders.RunningOrderSteps;
using static Furria.Api.Tests.Studio.StudioSeeds;

namespace Furria.Api.Tests.RunningOrders;

[SeedsAliases]
public sealed class PutActArchivedTests : IClassFixture<ApiTestFixture>
{
    private const string ArchivedOwnKindMessage =
        "Die Art dieses Ablaufpunkts ist archiviert. Stelle sie zuerst wieder her.";

    private readonly ApiTestFixture _fixture;

    public PutActArchivedTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Theory]
    [InlineData(Elferrat)]
    [InlineData(null)]
    public async Task Should_ReturnForbidden_When_AGroupAdminArchivesAnActOutsideHisGroups(
        string? groupAlias
    )
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(PlannerWithGardeAdmin(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        int? groupId = groupAlias is null ? null : ctx.Groups.Groups.IdOf(groupAlias);
        var actId = await CreateActAsync(planner, "Fremder Auftritt", groupId);
        var admin = await ctx.Identity.ClientForAsync(GardeAdmin, ct);

        var response = await SetAsync(admin, actId, archived: true);

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
        await ctx.Expected.Act(actId).ToBeInUse().AssertAsync(ct);
    }

    [Theory]
    [InlineData(Garde, HttpStatusCode.NoContent)]
    [InlineData(Elferrat, HttpStatusCode.Forbidden)]
    public async Task Should_ArchiveOnlyActsOfGroupsWithARehearsalRoom_When_TheArchiverMayEditEveryGroupsDances(
        string groupAlias,
        HttpStatusCode expected
    )
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(GardeWithDanceEditor(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var actId = await CreateActAsync(planner, "Büttenrede", ctx.Groups.Groups.IdOf(groupAlias));
        var clara = await ctx.Identity.ClientForAsync(Clara, ct);

        var response = await SetAsync(clara, actId, archived: true);

        Assert.Equal(expected, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_TheActsSessionHasEnded()
    {
        var ct = TestContext.Current.CancellationToken;
        SeededContext? ctx = null;
        var actId = 0;
        await _fixture.AtInstantAsync(
            InTheRunningSession,
            async () =>
            {
                ctx = await _fixture.BuildAsync(PlannerWithGala(_fixture.Today), ct);
                var client = await ctx.Identity.ClientForAsync(Planner, ct);
                actId = await CreateActAsync(client, "Gardetanz", ctx.Groups.Groups.IdOf(Garde));
            }
        );

        await _fixture.AtInstantAsync(
            AfterItsAshWednesday,
            async () =>
            {
                var client = await ctx!.Identity.SignInAgainAsync(Planner, ct);

                var response = await SetAsync(client, actId, archived: true);

                Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
                await ctx.Expected.Act(actId).ToBeInUse().AssertAsync(ct);
            }
        );
    }

    [Fact]
    public async Task Should_ReturnConflict_When_TheAblaufpunktsOwnKindWasArchivedMeanwhile()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(PlannerWithOwnActKinds(_fixture.Today), ct);
        var client = await ctx.Identity.ClientForAsync(Planner, ct);
        var honour = ctx.Groups.ActKinds.IdOf(Honour);
        var actId = await CreateActAsync(client, "Ehrung der Jubilare", actKindId: honour);
        (await SetAsync(client, actId, archived: true)).EnsureSuccessStatusCode();
        (
            await client.POSTAsync<ArchiveActKind, ArchiveActKindRequest>(
                new ArchiveActKindRequest { ActKindId = honour }
            )
        ).EnsureSuccessStatusCode();

        var response = await SetAsync(client, actId, archived: false);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        Assert.Equal(ArchivedOwnKindMessage, await RefusalOfAsync(response));
        await ctx.Expected.Act(actId).ToBeArchived().AssertAsync(ct);
    }

    private static Task<HttpResponseMessage> SetAsync(
        HttpClient client,
        int actId,
        bool archived
    ) =>
        client.PUTAsync<PutActArchived, PutActArchivedRequest>(
            new() { ActId = actId, Archived = archived }
        );
}
