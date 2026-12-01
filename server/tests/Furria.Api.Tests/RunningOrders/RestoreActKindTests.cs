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
public sealed class RestoreActKindTests : IClassFixture<ApiTestFixture>
{
    private const string OldBand = "alter-zug";
    private const string GuestGroups = "gastgruppen";
    private const string GroupKindNameMessage = "Eine Gruppenart heißt schon so.";
    private const string RestoredWithGroupKindMessage =
        "Eine Art aus einer Gruppenart wird mit der Gruppenart wiederhergestellt.";

    private static readonly DateOnly ArchivedIn2021 = new(2021, 1, 1);

    private readonly ApiTestFixture _fixture;

    public RestoreActKindTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    private static Task<HttpResponseMessage> RestoreKindAsync(HttpClient client, int actKindId) =>
        client.POSTAsync<RestoreActKind, RestoreActKindRequest>(
            new RestoreActKindRequest { ActKindId = actKindId }
        );

    [Fact]
    public async Task Should_RestoreTheOwnKind_When_NoRunningKindCarriesItsName()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(PlannerWithOwnActKinds(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var retired = ctx.Groups.ActKinds.IdOf(RetiredKind);

        var response = await RestoreKindAsync(planner, retired);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx.Expected.ActKind(retired).ToBeArchivedOn(null).AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_AGroupKindTookTheNameMeanwhile()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            PlannerWithOwnActKinds(_fixture.Today)
                + (
                    builder =>
                        builder.Groups(groups => groups.AddGroupKind(GuestGroups, "Gastauftritt"))
                ),
            ct
        );
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var retired = ctx.Groups.ActKinds.IdOf(RetiredKind);

        var response = await RestoreKindAsync(planner, retired);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        Assert.Equal(GroupKindNameMessage, await RefusalOfAsync(response));
        await ctx
            .Expected.ActKind(retired)
            .ToBeArchivedOn(_fixture.Today.AddDays(-10))
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_TheKindComesFromAGroupKind()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            PlannerWithOwnActKinds(_fixture.Today)
                + (
                    builder =>
                        builder.Groups(groups =>
                            groups.AddGroupKind(OldBand, "Spielmannszug", ArchivedIn2021)
                        )
                ),
            ct
        );
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var oldBand = ctx.Groups.ActKinds.IdOf(OldBand);

        var response = await RestoreKindAsync(planner, oldBand);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        Assert.Equal(RestoredWithGroupKindMessage, await RefusalOfAsync(response));
        await ctx.Expected.ActKind(oldBand).ToBeArchivedOn(ArchivedIn2021).AssertAsync(ct);
    }
}
