using FastEndpoints;
using Furria.Api.Endpoints.ActKinds;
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
            PlannerWithOwnActKinds(_fixture.Today) + SpeakersOfTheirOwnKind,
            ct
        );
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);

        var (_, result) = await planner.GETAsync<GetActKinds, GetActKindsResponse>();

        Assert.Equal(
            [
                ("Büttenrede", ctx.Groups.GroupKinds.IdOf(SpeechKind), null),
                ("Gesang", ctx.Groups.GroupKinds.IdOf(SingingKind), null),
                ("Tanz", ctx.Groups.GroupKinds.IdOf(DanceKind), null),
                ("Ehrung", null, null),
                ("Gastauftritt", (int?)null, (DateOnly?)_fixture.Today.AddDays(-10)),
            ],
            result.ActKinds.Select(kind => (kind.Name, kind.GroupKindId, kind.ArchivedOn))
        );
    }
}
