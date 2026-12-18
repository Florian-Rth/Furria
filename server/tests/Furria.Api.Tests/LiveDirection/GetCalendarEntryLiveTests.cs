using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Calendar;
using Furria.Core.LiveDirection;
using Furria.Tests.Common;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.LiveDirection.LiveDirectionSeeds;
using static Furria.Api.Tests.LiveDirection.LiveDirectionSteps;
using static Furria.Api.Tests.RunningOrders.RunningOrderSeeds;
using static Furria.Api.Tests.RunningOrders.RunningOrderSteps;

namespace Furria.Api.Tests.LiveDirection;

[SeedsAliases]
public sealed class GetCalendarEntryLiveTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public GetCalendarEntryLiveTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_FollowTheEveningWithHerActMarked_When_HerGroupIsCalledNext()
    {
        var ct = TestContext.Current.CancellationToken;
        var (gala, regie, anna) = await EveningAsync(ct);
        await AdvancedAsync(regie, await StartedAsync(regie, gala));

        var (response, result) = await GetAsync(anna, gala);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(LiveEveningPhase.OnStage, result.Evening!.Phase);
        Assert.Equal(
            [
                (LiveLineState.OnStage, false),
                (LiveLineState.Next, true),
                (LiveLineState.Coming, false),
            ],
            result.Lines.Select(line => (line.State, line.Own))
        );
    }

    [Fact]
    public async Task Should_ShowTheOrderWithNothingRun_When_OnlyAProbelaufRuns()
    {
        var ct = TestContext.Current.CancellationToken;
        var (gala, regie, anna) = await EveningAsync(ct);
        await AdvancedAsync(regie, await StartedAsync(regie, gala, trial: true));

        var (_, result) = await GetAsync(anna, gala);

        Assert.Null(result.Evening);
        Assert.All(result.Lines, line => Assert.Equal(LiveLineState.Coming, line.State));
    }

    [Fact]
    public async Task Should_FollowTheProbelauf_When_TheRegieLooks()
    {
        var ct = TestContext.Current.CancellationToken;
        var (gala, regie, _) = await EveningAsync(ct);
        await AdvancedAsync(regie, await StartedAsync(regie, gala, trial: true));

        var (_, result) = await GetAsync(regie, gala);

        Assert.True(result.Evening!.Trial);
        Assert.Equal(LiveLineState.OnStage, result.Lines[0].State);
    }

    [Fact]
    public async Task Should_RefuseTheEvening_When_TheMemberDoesNotSeeTheEvent()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithFollowers(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var hidden = ctx.Club.Events.IdOf(Hidden);
        await PlacedActsAsync(planner, hidden, "Einmarsch");
        var anna = await ctx.Identity.ClientForAsync(Anna, ct);

        var (response, _) = await GetAsync(anna, hidden);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    private async Task<(int Gala, HttpClient Regie, HttpClient Anna)> EveningAsync(
        CancellationToken ct
    )
    {
        var ctx = await _fixture.BuildAsync(RegieWithFollowers(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        var einmarsch = await CreateActAsync(planner, "Einmarsch");
        var gardetanz = await CreateActAsync(planner, "Gardetanz", ctx.Groups.Groups.IdOf(Garde));
        var finale = await CreateActAsync(planner, "Finale");
        await SavedAsync(
            planner,
            gala,
            null,
            [Line(einmarsch, 0), Line(gardetanz, 1), Line(finale, 2)]
        );

        return (
            gala,
            await ctx.Identity.ClientForAsync(Regie, ct),
            await ctx.Identity.ClientForAsync(Anna, ct)
        );
    }

    private static Task<TestResult<GetCalendarEntryLiveResponse>> GetAsync(
        HttpClient client,
        int eventId
    ) =>
        client.GETAsync<
            GetCalendarEntryLive,
            GetCalendarEntryLiveRequest,
            GetCalendarEntryLiveResponse
        >(new() { CalendarEntryId = eventId });
}
