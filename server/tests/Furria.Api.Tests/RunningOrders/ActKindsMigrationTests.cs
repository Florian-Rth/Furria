using FastEndpoints;
using Furria.Api.Endpoints.ActKinds;
using Furria.Api.Endpoints.RunningOrders;
using Furria.Core.Club;
using Furria.Core.RunningOrders;
using Furria.Tests.Common;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.RunningOrders.RunningOrderSeeds;
using static Furria.Api.Tests.RunningOrders.RunningOrderSteps;

namespace Furria.Api.Tests.RunningOrders;

[SeedsAliases]
public sealed class ActKindsMigrationTests : IClassFixture<ApiTestFixture>
{
    private const string BeforeActKinds = "20261201082058_GroupKindTools";

    private readonly ApiTestFixture _fixture;

    public ActKindsMigrationTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_FileEveryActUnderTheClubsKinds_When_TheActKindsArrive()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            PlannerWithGala(_fixture.Today) + SpeakersOfTheirOwnKind,
            ct
        );
        await _fixture.MigrateDatabaseToAsync(BeforeActKinds, ct);
        var speakers = ctx.Groups.Groups.IdOf(Speakers);
        var timelessPoint = await _fixture.InsertActBeforeActKindsAsync(
            "Einzug der Redner",
            speakers,
            "Point",
            null,
            ct
        );
        var kindlessGroupAct = await _fixture.InsertActBeforeActKindsAsync(
            "Zwischenspiel",
            speakers,
            null,
            null,
            ct
        );
        var pastGuest = await _fixture.InsertActBeforeActKindsAsync(
            "Alter Gast",
            null,
            "Show",
            ClubSession.EarliestSessionYear,
            ct
        );
        var guestSpeech = await _fixture.InsertActBeforeActKindsAsync(
            "Festrede",
            null,
            "Speech",
            RunningSessionYear,
            ct
        );
        var guestDance = await _fixture.InsertActBeforeActKindsAsync(
            "Gasttanz",
            null,
            "Dance",
            RunningSessionYear,
            ct
        );
        var entrance = await _fixture.InsertActBeforeActKindsAsync(
            "Einmarsch",
            null,
            "Point",
            null,
            ct
        );

        await _fixture.RunDatabaseMigratorAsync(ct);

        await ctx
            .Expected.Act(timelessPoint)
            .ToHaveActKindNamed("Büttenrede")
            .Act(timelessPoint)
            .ToBelongToASession()
            .Act(kindlessGroupAct)
            .ToBelongToASession()
            .Act(pastGuest)
            .ToBelongToSession(null)
            .Act(pastGuest)
            .ToBeArchived()
            .Act(guestSpeech)
            .ToHaveActKindNamed("Rede")
            .Act(guestSpeech)
            .ToBelongToSession(null)
            .Act(guestDance)
            .ToHaveActKindNamed("Tanz")
            .Act(entrance)
            .ToHaveActKindNamed(null)
            .AssertAsync(ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var (_, kinds) = await planner.GETAsync<GetActKinds, GetActKindsResponse>();
        Assert.Equal(
            ["Büttenrede", "Gesang", "Tanz", "Rede", "Show"],
            kinds.ActKinds.Select(kind => kind.Name)
        );
    }

    [Fact]
    public async Task Should_KeepTheKindSpreadRule_When_TheActKindsArriveAgain()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(PlannerWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var eventId = ctx.Club.Events.IdOf(Gala);
        var tanz = await CreateActAsync(planner, "Gardetanz", ctx.Groups.Groups.IdOf(Garde));
        await SavedAsync(
            planner,
            eventId,
            null,
            [Line(tanz, 0)],
            [
                new()
                {
                    Kind = RunningOrderRuleKind.KindSpread,
                    Strength = RuleStrength.Prefer,
                    ActId = null,
                    OtherActId = null,
                    ActKindId = ctx.Groups.ActKinds.IdOf(DanceKind),
                },
            ]
        );
        await _fixture.MigrateDatabaseToAsync(BeforeActKinds, ct);

        await _fixture.RunDatabaseMigratorAsync(ct);

        planner = await ctx.Identity.SignInAgainAsync(Planner, ct);
        var (_, kinds) = await planner.GETAsync<GetActKinds, GetActKindsResponse>();
        var (_, order) = await planner.GETAsync<
            GetRunningOrder,
            GetRunningOrderRequest,
            GetRunningOrderResponse
        >(new() { EventId = eventId });
        var rule = Assert.Single(order.Rules);
        Assert.Equal(Assert.Single(kinds.ActKinds).ActKindId, rule.ActKindId);
        Assert.Equal(
            Assert.Single(kinds.ActKinds).ActKindId,
            Assert.Single(order.Lines).Act.ActKind?.ActKindId
        );
    }
}
