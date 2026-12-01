using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.ActKinds;
using Furria.Api.Endpoints.Acts;
using Furria.Tests.Common;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.RunningOrders.RunningOrderSeeds;
using static Furria.Api.Tests.RunningOrders.RunningOrderSteps;

namespace Furria.Api.Tests.RunningOrders;

[SeedsAliases]
public sealed class ArchiveActKindTests : IClassFixture<ApiTestFixture>
{
    private const string KindInUseMessage =
        "Diese Art ist in Benutzung. Ordne die Ablaufpunkte zuerst einer anderen Art zu.";
    private const string ArchivedWithGroupKindMessage =
        "Eine Art aus einer Gruppenart wird mit der Gruppenart archiviert.";

    private readonly ApiTestFixture _fixture;

    public ArchiveActKindTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    private static Task<HttpResponseMessage> ArchiveKindAsync(HttpClient client, int actKindId) =>
        client.POSTAsync<ArchiveActKind, ArchiveActKindRequest>(
            new ArchiveActKindRequest { ActKindId = actKindId }
        );

    [Fact]
    public async Task Should_ArchiveTheOwnKind_When_OnlyAnArchivedAblaufpunktCarriesIt()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(PlannerWithOwnActKinds(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var honour = ctx.Groups.ActKinds.IdOf(Honour);
        var actId = await CreateActAsync(planner, "Ehrung der Jubilare", actKindId: honour);
        (
            await planner.PUTAsync<PutActArchived, PutActArchivedRequest>(
                new PutActArchivedRequest { ActId = actId, Archived = true }
            )
        ).EnsureSuccessStatusCode();

        var response = await ArchiveKindAsync(planner, honour);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx
            .Expected.ActKind(honour)
            .ToBeArchivedOn(_fixture.Today)
            .Act(actId)
            .ToHaveActKind(honour)
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_ARunningAblaufpunktCarriesIt()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(PlannerWithOwnActKinds(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var honour = ctx.Groups.ActKinds.IdOf(Honour);
        await CreateActAsync(planner, "Ehrung der Jubilare", actKindId: honour);

        var response = await ArchiveKindAsync(planner, honour);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        Assert.Equal(KindInUseMessage, await RefusalOfAsync(response));
        await ctx.Expected.ActKind(honour).ToBeArchivedOn(null).AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_TheKindComesFromAGroupKind()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(PlannerWithOwnActKinds(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var dance = ctx.Groups.ActKinds.IdOf(DanceKind);

        var response = await ArchiveKindAsync(planner, dance);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        Assert.Equal(ArchivedWithGroupKindMessage, await RefusalOfAsync(response));
        await ctx.Expected.ActKind(dance).ToBeArchivedOn(null).AssertAsync(ct);
    }
}
