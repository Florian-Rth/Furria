using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Acts;
using Furria.Tests.Common;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.RunningOrders.RunningOrderSeeds;
using static Furria.Api.Tests.Studio.StudioSeeds;
using static Furria.Api.Tests.Studio.StudioSteps;

namespace Furria.Api.Tests.Studio;

[SeedsAliases]
public sealed class PutActSpotsTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public PutActSpotsTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_AddASpotPerHolderInOrder_When_TheDanceHasNoSpotsYet()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(GardeWithDancers(_fixture.Today), ct);
        var actId = await GardetanzAsync(ctx, ct);
        var admin = await ctx.Identity.ClientForAsync(GardeAdmin, ct);
        var anna = ctx.Identity.People.IdOf(Anna);
        var ben = ctx.Identity.People.IdOf(Ben);

        var response = await HoldSpotsAsync(admin, actId, [ben, null, anna]);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        Assert.Equal([(1, ben), (2, (int?)null), (3, anna)], await HoldersOfAsync(admin, actId));
    }

    [Fact]
    public async Task Should_SwapTheHoldersAndKeepTheSpots_When_TwoHoldersTradePlaces()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(GardeWithDancers(_fixture.Today), ct);
        var actId = await GardetanzAsync(ctx, ct);
        var admin = await ctx.Identity.ClientForAsync(GardeAdmin, ct);
        var anna = ctx.Identity.People.IdOf(Anna);
        var ben = ctx.Identity.People.IdOf(Ben);
        await HoldSpotsAsync(admin, actId, [anna, ben]);
        var spotIds = await SpotIdsOfAsync(admin, actId);

        await HoldSpotsAsync(admin, actId, [ben, anna]);

        Assert.Equal([(1, ben), (2, anna)], await HoldersOfAsync(admin, actId));
        Assert.Equal(spotIds, await SpotIdsOfAsync(admin, actId));
    }

    [Fact]
    public async Task Should_FreeTheSpotsBeyondTheList_When_FewerHoldersThanSpotsAreGiven()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(GardeWithDancers(_fixture.Today), ct);
        var actId = await GardetanzAsync(ctx, ct);
        var admin = await ctx.Identity.ClientForAsync(GardeAdmin, ct);
        var anna = ctx.Identity.People.IdOf(Anna);
        var ben = ctx.Identity.People.IdOf(Ben);
        await HoldSpotsAsync(admin, actId, [anna, ben, null]);

        await HoldSpotsAsync(admin, actId, [ben]);

        Assert.Equal(
            [(1, ben), (2, (int?)null), (3, (int?)null)],
            await HoldersOfAsync(admin, actId)
        );
    }

    [Fact]
    public async Task Should_Refuse_When_AHolderIsNotInTheGroup()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(GardeWithDancers(_fixture.Today), ct);
        var actId = await GardetanzAsync(ctx, ct);
        var admin = await ctx.Identity.ClientForAsync(GardeAdmin, ct);

        var response = await HoldSpotsAsync(
            admin,
            actId,
            [ctx.Identity.People.IdOf(Anna), ctx.Identity.People.IdOf(Clara)]
        );

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        Assert.Empty(await HoldersOfAsync(admin, actId));
    }

    [Fact]
    public async Task Should_Refuse_When_APersonWouldHoldTwoSpots()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(GardeWithDancers(_fixture.Today), ct);
        var actId = await GardetanzAsync(ctx, ct);
        var admin = await ctx.Identity.ClientForAsync(GardeAdmin, ct);
        var anna = ctx.Identity.People.IdOf(Anna);

        var response = await HoldSpotsAsync(admin, actId, [anna, null, anna]);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Empty(await HoldersOfAsync(admin, actId));
    }

    [Fact]
    public async Task Should_AddTheMissingSpotsAfterTheLastOne_When_TheListOutgrowsTheSpots()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(GardeWithDancers(_fixture.Today), ct);
        var actId = await GardetanzAsync(ctx, ct);
        var admin = await ctx.Identity.ClientForAsync(GardeAdmin, ct);
        var anna = ctx.Identity.People.IdOf(Anna);
        var ben = ctx.Identity.People.IdOf(Ben);
        await HoldSpotsAsync(admin, actId, [anna]);
        var firstSpotIds = await SpotIdsOfAsync(admin, actId);

        await HoldSpotsAsync(admin, actId, [null, anna, ben]);

        Assert.Equal([(1, (int?)null), (2, anna), (3, ben)], await HoldersOfAsync(admin, actId));
        Assert.Equal(firstSpotIds, (await SpotIdsOfAsync(admin, actId)).Take(1));
    }

    [Fact]
    public async Task Should_Refuse_When_TheDanceIsArchived()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(GardeWithDancers(_fixture.Today), ct);
        var actId = await GardetanzAsync(ctx, ct);
        var admin = await ctx.Identity.ClientForAsync(GardeAdmin, ct);
        await admin.PUTAsync<PutActArchived, PutActArchivedRequest>(
            new() { ActId = actId, Archived = true }
        );

        var response = await HoldSpotsAsync(admin, actId, [ctx.Identity.People.IdOf(Anna)]);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
    }

    [Fact]
    public async Task Should_HandOutTheSpots_When_ACoEditorDistributesThem()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(GardeWithDancers(_fixture.Today), ct);
        var actId = await GardetanzAsync(ctx, ct);
        var admin = await ctx.Identity.ClientForAsync(GardeAdmin, ct);
        var anna = ctx.Identity.People.IdOf(Anna);
        await GrantCoEditorAsync(admin, actId, anna);
        var annaClient = await ctx.Identity.ClientForAsync(Anna, ct);

        var response = await HoldSpotsAsync(annaClient, actId, [anna]);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        Assert.Equal([(1, anna)], await HoldersOfAsync(admin, actId));
    }

    [Fact]
    public async Task Should_Refuse_When_AGroupMemberWithoutEditingDistributesThem()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(GardeWithDancers(_fixture.Today), ct);
        var actId = await GardetanzAsync(ctx, ct);
        var anna = ctx.Identity.People.IdOf(Anna);
        var annaClient = await ctx.Identity.ClientForAsync(Anna, ct);

        var response = await HoldSpotsAsync(annaClient, actId, [anna]);

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    private static Task<HttpResponseMessage> HoldSpotsAsync(
        HttpClient client,
        int actId,
        IReadOnlyList<int?> holderIds
    ) =>
        client.PUTAsync<PutActSpots, PutActSpotsRequest>(
            new() { ActId = actId, HolderIds = holderIds }
        );

    private static async Task<IReadOnlyList<(int Number, int? HolderId)>> HoldersOfAsync(
        HttpClient client,
        int actId
    ) =>
        [
            .. (await StudioOfAsync(client, actId))
                .Studio!.Spots.OrderBy(spot => spot.Number)
                .Select(spot => (spot.Number, spot.Person?.PersonId)),
        ];

    private static async Task<IReadOnlyList<int>> SpotIdsOfAsync(HttpClient client, int actId) =>
        [
            .. (await StudioOfAsync(client, actId))
                .Studio!.Spots.OrderBy(spot => spot.Number)
                .Select(spot => spot.SpotId),
        ];
}
