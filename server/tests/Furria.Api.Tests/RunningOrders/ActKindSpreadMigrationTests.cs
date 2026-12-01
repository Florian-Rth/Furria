using FastEndpoints;
using Furria.Api.Endpoints.RunningOrders;
using Furria.Core.RunningOrders;
using Furria.Tests.Common;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.RunningOrders.RunningOrderSeeds;
using static Furria.Api.Tests.RunningOrders.RunningOrderSteps;

namespace Furria.Api.Tests.RunningOrders;

[SeedsAliases]
public sealed class ActKindSpreadMigrationTests : IClassFixture<ApiTestFixture>
{
    private const string BeforeSpreadKinds = "20261201093504_ActKindsAreTheClubsList";

    private readonly ApiTestFixture _fixture;

    public ActKindSpreadMigrationTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_KeepEachKindApartAsStrictlyAsItsStrongestRuleAndPauseItWhereItHadNone_When_TheEveningRulesMoveOntoTheKinds()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(PlannerWithOwnActKinds(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var honour = ctx.Groups.ActKinds.IdOf(Honour);
        var dance = ctx.Groups.ActKinds.IdOf(DanceKind);
        var gala = ctx.Club.Events.IdOf(Gala);
        var summerParty = ctx.Club.Events.IdOf(SummerParty);
        var jubilare = await CreateActAsync(planner, "Ehrung der Jubilare", actKindId: honour);
        await SavedAsync(planner, gala, null, [Line(jubilare, 0)]);
        await SavedAsync(planner, summerParty, null, [Line(jubilare, 0)]);
        await _fixture.MigrateDatabaseToAsync(BeforeSpreadKinds, ct);
        await _fixture.InsertKindSpreadRuleBeforeSpreadKindsAsync(gala, honour, "Prefer", ct);
        await _fixture.InsertKindSpreadRuleBeforeSpreadKindsAsync(summerParty, honour, "Must", ct);
        await _fixture.InsertKindSpreadRuleBeforeSpreadKindsAsync(gala, dance, "Prefer", ct);

        await _fixture.RunDatabaseMigratorAsync(ct);

        await ctx
            .Expected.ActKind(honour)
            .ToHaveSpread(RuleStrength.Must)
            .ActKind(dance)
            .ToHaveSpread(RuleStrength.Prefer)
            .ActKind(ctx.Groups.ActKinds.IdOf(RetiredKind))
            .ToHaveSpread(null)
            .AssertAsync(ct);
        planner = await ctx.Identity.SignInAgainAsync(Planner, ct);
        var galaOrder = await RunningOrderOfAsync(planner, gala);
        var summerPartyOrder = await RunningOrderOfAsync(planner, summerParty);
        Assert.Empty(galaOrder.Rules);
        Assert.Equal(
            [(dance, false), (honour, false)],
            galaOrder.SpreadKinds.Select(kind => (kind.ActKindId, kind.Paused))
        );
        Assert.Equal(
            [(dance, true), (honour, false)],
            summerPartyOrder.SpreadKinds.Select(kind => (kind.ActKindId, kind.Paused))
        );
    }

    private static async Task<GetRunningOrderResponse> RunningOrderOfAsync(
        HttpClient client,
        int eventId
    )
    {
        var (_, order) = await client.GETAsync<
            GetRunningOrder,
            GetRunningOrderRequest,
            GetRunningOrderResponse
        >(new() { EventId = eventId });

        return order;
    }
}
