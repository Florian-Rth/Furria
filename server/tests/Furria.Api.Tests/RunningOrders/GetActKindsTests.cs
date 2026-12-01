using FastEndpoints;
using Furria.Api.Endpoints.ActKinds;
using Furria.Core.RunningOrders;
using Furria.Tests.Common;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.RunningOrders.RunningOrderSeeds;

namespace Furria.Api.Tests.RunningOrders;

[SeedsAliases]
public sealed class GetActKindsTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public GetActKindsTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_ListTheGroupKindsFirstThenTheOwnKinds_When_APlannerAsks()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            PlannerWithOwnActKinds(_fixture.Today)
                + SpeakersOfTheirOwnKind
                + (
                    builder =>
                        builder.Groups(groups =>
                            groups.AddActKind("musik", "Musik", spread: RuleStrength.Must)
                        )
                ),
            ct
        );
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);

        var (_, result) = await planner.GETAsync<GetActKinds, GetActKindsResponse>();

        Assert.Equal(
            [
                ("Büttenrede", ctx.Groups.GroupKinds.IdOf(SpeechKind), null, null),
                ("Gesang", ctx.Groups.GroupKinds.IdOf(SingingKind), null, null),
                ("Tanz", ctx.Groups.GroupKinds.IdOf(DanceKind), null, null),
                ("Ehrung", null, null, null),
                (
                    "Gastauftritt",
                    (int?)null,
                    (RuleStrength?)null,
                    (DateOnly?)_fixture.Today.AddDays(-10)
                ),
                ("Musik", null, RuleStrength.Must, null),
            ],
            result.ActKinds.Select(kind =>
                (kind.Name, kind.GroupKindId, kind.Spread, kind.ArchivedOn)
            )
        );
    }
}
