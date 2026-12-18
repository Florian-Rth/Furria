using FastEndpoints;
using Furria.Api.Endpoints.LiveDirection;
using Furria.Tests.Common;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.LiveDirection.LiveDirectionSeeds;
using static Furria.Api.Tests.LiveDirection.LiveDirectionSteps;
using static Furria.Api.Tests.RunningOrders.RunningOrderSeeds;
using static Furria.Api.Tests.RunningOrders.RunningOrderSteps;

namespace Furria.Api.Tests.LiveDirection;

[SeedsAliases]
public sealed class GetCurrentLiveEveningTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public GetCurrentLiveEveningTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_LeadToTheLiveEvening_When_AMemberSeesIt()
    {
        var ct = TestContext.Current.CancellationToken;
        var evening = await EveningAsync(ct);
        await AdvancedAsync(evening.Regie, await StartedAsync(evening.Regie, evening.Gala));

        var (_, result) = await GetAsync(evening.Anna);

        Assert.Equal(evening.Gala, result.Live!.EventId);
        Assert.Equal(("Einmarsch", false), (result.Live.OnStage!.Name, result.Live.OnStage.Own));
        Assert.Equal(("Gardetanz", true), (result.Live.Next!.Name, result.Live.Next.Own));
        Assert.Null(result.NextToRun);
    }

    [Fact]
    public async Task Should_ShowNothing_When_OnlyAProbelaufRunsForAMember()
    {
        var ct = TestContext.Current.CancellationToken;
        var evening = await EveningAsync(ct);
        await StartedAsync(evening.Regie, evening.Gala, trial: true);

        var (_, result) = await GetAsync(evening.Anna);

        Assert.Null(result.Live);
        Assert.Null(result.NextToRun);
    }

    [Fact]
    public async Task Should_ShowTheProbelauf_When_TheRegieRunsOne()
    {
        var ct = TestContext.Current.CancellationToken;
        var evening = await EveningAsync(ct);
        await StartedAsync(evening.Regie, evening.Gala, trial: true);

        var (_, result) = await GetAsync(evening.Regie);

        Assert.True(result.Live!.Trial);
        Assert.Equal("Einmarsch", result.Live.Next!.Name);
    }

    [Fact]
    public async Task Should_OfferTheNextEventToRun_When_NothingIsLiveForTheRegie()
    {
        var ct = TestContext.Current.CancellationToken;
        var evening = await EveningAsync(ct);

        var (_, result) = await GetAsync(evening.Regie);

        Assert.Null(result.Live);
        Assert.Equal(evening.Gala, result.NextToRun!.EventId);
    }

    private async Task<FollowedEvening> EveningAsync(CancellationToken ct)
    {
        var ctx = await _fixture.BuildAsync(RegieWithFollowers(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        var einmarsch = await CreateActAsync(planner, "Einmarsch");
        var gardetanz = await CreateActAsync(planner, "Gardetanz", ctx.Groups.Groups.IdOf(Garde));
        await SavedAsync(planner, gala, null, [Line(einmarsch, 0), Line(gardetanz, 1)]);

        return new FollowedEvening(
            gala,
            await ctx.Identity.ClientForAsync(Regie, ct),
            await ctx.Identity.ClientForAsync(Anna, ct)
        );
    }

    private static Task<TestResult<GetCurrentLiveEveningResponse>> GetAsync(HttpClient client) =>
        client.GETAsync<GetCurrentLiveEvening, GetCurrentLiveEveningResponse>();

    private sealed record FollowedEvening(int Gala, HttpClient Regie, HttpClient Anna);
}
