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

namespace Furria.Api.Tests.Studio;

[SeedsAliases]
public sealed class GetGroupDancesTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public GetGroupDancesTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_KeepEarlierSessionsApart_When_TheGroupDancedInFormerSessions()
    {
        var ct = TestContext.Current.CancellationToken;
        SeededContext? ctx = null;
        await _fixture.AtInstantAsync(
            InTheRunningSession.AddYears(-2),
            async () =>
            {
                ctx = await _fixture.BuildAsync(GardeWithDancers(_fixture.Today), ct);
                await GardetanzAsync(ctx, ct, name: "Marsch 2024");
            }
        );
        await _fixture.AtInstantAsync(
            InTheRunningSession.AddYears(-1),
            async () =>
            {
                await ctx!.Identity.SignInAgainAsync(GardeAdmin, ct);
                await GardetanzAsync(ctx, ct, name: "Marsch 2025");
            }
        );

        await _fixture.AtInstantAsync(
            InTheRunningSession,
            async () =>
            {
                var admin = await ctx!.Identity.SignInAgainAsync(GardeAdmin, ct);
                var garde = ctx.Groups.Groups.IdOf(Garde);
                await GardetanzAsync(ctx, ct, name: "Polka");
                await GardetanzAsync(ctx, ct, name: "Marsch");
                await CreateActAsync(
                    admin,
                    "Zugabe",
                    garde,
                    ActKind.Dance,
                    sessionYear: RunningSessionYear + 1
                );
                var anna = await ctx.Identity.SignInAgainAsync(Anna, ct);

                var dances = await DancesOfAsync(anna, garde);

                Assert.Equal(RunningSessionYear, dances.RelevantSessionYear);
                Assert.Equal(
                    [("Polka", 2026), ("Marsch", 2026), ("Zugabe", 2027)],
                    dances.Current.Select(dance => (dance.Name, dance.SessionYear))
                );
                Assert.Equal(
                    [("Marsch 2025", 2025), ("Marsch 2024", 2024)],
                    dances.Earlier.Select(dance => (dance.Name, dance.SessionYear))
                );
            }
        );
    }

    [Fact]
    public async Task Should_CountStepsAndPlacedVideos_When_AMemberHoldsASpot()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(GardeWithDancers(_fixture.Today), ct);
        var actId = await GardetanzAsync(ctx, ct);
        var admin = await ctx.Identity.ClientForAsync(GardeAdmin, ct);
        await SongOfAsync(_fixture, admin, actId, 60, ct);
        await CreateStepAsync(admin, actId, 0, 20);
        await CreateStepAsync(admin, actId, 20, 40);
        var placedVideoId = await VideoOfAsync(_fixture, admin, actId, 30, ct);
        await PlaceVideoAsync(admin, actId, placedVideoId, 0);
        await VideoOfAsync(_fixture, admin, actId, 30, ct);
        await AddSpotAsync(admin, actId);
        var annasSpotId = await AddSpotAsync(admin, actId);
        await AssignSpotAsync(admin, actId, annasSpotId, ctx.Identity.People.IdOf(Anna));
        var anna = await ctx.Identity.ClientForAsync(Anna, ct);

        var dances = await DancesOfAsync(anna, ctx.Groups.Groups.IdOf(Garde));

        var dance = Assert.Single(dances.Current);
        Assert.Equal((2, 2, 1), (dance.ViewerSpot, dance.StepCount, dance.VideoCount));
    }

    [Fact]
    public async Task Should_ListEveryActOfTheGroup_When_ItsKindHasTheRehearsalRoom()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(GardeWithDancers(_fixture.Today), ct);
        var garde = ctx.Groups.Groups.IdOf(Garde);
        var admin = await ctx.Identity.ClientForAsync(GardeAdmin, ct);
        await GardetanzAsync(ctx, ct);
        await CreateActAsync(admin, "Büttenrede", garde, ActKind.Speech);
        var anna = await ctx.Identity.ClientForAsync(Anna, ct);

        var dances = await DancesOfAsync(anna, garde);

        Assert.Equal(["Gardetanz", "Büttenrede"], dances.Current.Select(dance => dance.Name));
    }

    [Fact]
    public async Task Should_ReturnNotFound_When_TheGroupHasNoRehearsalRoom()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(GardeWithDancers(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);

        var (response, _) = await planner.GETAsync<
            GetGroupDances,
            GetGroupDancesRequest,
            GetGroupDancesResponse
        >(new() { GroupId = ctx.Groups.Groups.IdOf(Elferrat) });

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Theory]
    [InlineData(GardeAdmin, true)]
    [InlineData(Anna, false)]
    [InlineData(Clara, true)]
    public async Task Should_ListAnArchivedDanceAmongEarlierOnes_When_TheViewerManagesTheGroup(
        string viewer,
        bool listed
    )
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(GardeWithDanceEditor(_fixture.Today), ct);
        var admin = await ctx.Identity.ClientForAsync(GardeAdmin, ct);
        await GardetanzAsync(ctx, ct);
        var archivedId = await GardetanzAsync(ctx, ct, name: "Alter Tanz");
        await admin.PUTAsync<PutActArchived, PutActArchivedRequest>(
            new() { ActId = archivedId, Archived = true }
        );
        var client = await ctx.Identity.ClientForAsync(viewer, ct);

        var dances = await DancesOfAsync(client, ctx.Groups.Groups.IdOf(Garde));

        string[] earlier = listed ? ["Alter Tanz"] : [];
        Assert.Equal(["Gardetanz"], dances.Current.Select(dance => dance.Name));
        Assert.Equal(earlier, dances.Earlier.Select(dance => dance.Name));
    }

    [Fact]
    public async Task Should_Forbid_When_TheViewerHasNoTieToTheGroup()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(GardeWithDancers(_fixture.Today), ct);
        var client = await ctx.Identity.ClientForAsync(Clara, ct);

        var (response, _) = await client.GETAsync<
            GetGroupDances,
            GetGroupDancesRequest,
            GetGroupDancesResponse
        >(new() { GroupId = ctx.Groups.Groups.IdOf(Garde) });

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    private static async Task<GetGroupDancesResponse> DancesOfAsync(HttpClient client, int groupId)
    {
        var (response, result) = await client.GETAsync<
            GetGroupDances,
            GetGroupDancesRequest,
            GetGroupDancesResponse
        >(new() { GroupId = groupId });
        response.EnsureSuccessStatusCode();

        return result;
    }
}
