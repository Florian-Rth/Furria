using FastEndpoints;
using Furria.Api.Endpoints.LiveDirection;
using Furria.Application.LiveDirection;
using Furria.Core.Club;
using Furria.Tests.Common;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.LiveDirection.LiveDirectionSeeds;
using static Furria.Api.Tests.LiveDirection.LiveDirectionSteps;
using static Furria.Api.Tests.RunningOrders.RunningOrderSeeds;

namespace Furria.Api.Tests.LiveDirection;

[SeedsAliases]
public sealed class GetPublicLiveLinkTests : IClassFixture<ApiTestFixture>
{
    private const string Yesterday = "gestern";

    private readonly ApiTestFixture _fixture;

    public GetPublicLiveLinkTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_LeadToTheLiveEvening_When_AnEveningIsLive()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithToday(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        await PlacedActsAsync(planner, gala, "Einmarsch");
        await PlacedActsAsync(planner, ctx.Club.Events.IdOf(Tonight), "Heimatlied");
        await StartedAsync(regie, gala);

        var (_, result) = await GetAsync();

        Assert.Equal(LiveLinkTarget.Evening, result.Target);
        Assert.StartsWith($"/events/{gala}-", result.EventPath);
    }

    [Fact]
    public async Task Should_LeadToTodaysEvening_When_ItHasNotRunYet()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithToday(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var tonight = ctx.Club.Events.IdOf(Tonight);
        await PlacedActsAsync(planner, tonight, "Heimatlied");

        var (_, result) = await GetAsync();

        Assert.Equal(LiveLinkTarget.Evening, result.Target);
        Assert.StartsWith($"/events/{tonight}-", result.EventPath);
    }

    [Fact]
    public async Task Should_LeadToTheEveningNotYetRun_When_AnotherEveningTodayHasRun()
    {
        var ct = TestContext.Current.CancellationToken;
        AtTodays(new TimeOnly(16, 0));
        var ctx = await _fixture.BuildAsync(RegieWithToday(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var afternoon = ctx.Club.Events.IdOf(Afternoon);
        var tonight = ctx.Club.Events.IdOf(Tonight);
        await PlacedActsAsync(planner, afternoon, "Kinderlied");
        await PlacedActsAsync(planner, tonight, "Heimatlied");
        await EndAsync(regie, await StartedAsync(regie, afternoon));

        var (_, result) = await GetAsync();

        Assert.StartsWith($"/events/{tonight}-", result.EventPath);
    }

    [Fact]
    public async Task Should_LeadToTheEveningThatRanLast_When_TodaysEveningsHaveAllRun()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithToday(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var afternoon = ctx.Club.Events.IdOf(Afternoon);
        var tonight = ctx.Club.Events.IdOf(Tonight);
        await PlacedActsAsync(planner, afternoon, "Kinderlied");
        await PlacedActsAsync(planner, tonight, "Heimatlied");
        await EndAsync(regie, await StartedAsync(regie, tonight));
        _fixture.TimeProvider.SetUtcNow(_fixture.TimeProvider.GetUtcNow().AddMinutes(1));
        await EndAsync(regie, await StartedAsync(regie, afternoon));

        var (_, result) = await GetAsync();

        Assert.StartsWith($"/events/{afternoon}-", result.EventPath);
    }

    [Fact]
    public async Task Should_LeadToTheEveningThatRan_When_TheOtherEveningTodayIsOverUnrun()
    {
        var ct = TestContext.Current.CancellationToken;
        AtTodays(new TimeOnly(16, 0));
        var ctx = await _fixture.BuildAsync(RegieWithToday(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var tonight = ctx.Club.Events.IdOf(Tonight);
        await PlacedActsAsync(planner, ctx.Club.Events.IdOf(Afternoon), "Kinderlied");
        await PlacedActsAsync(planner, tonight, "Heimatlied");
        await EndAsync(regie, await StartedAsync(regie, tonight));
        AtTodays(new TimeOnly(23, 30));

        var (_, result) = await GetAsync();

        Assert.StartsWith($"/events/{tonight}-", result.EventPath);
    }

    [Fact]
    public async Task Should_LeadToTheProbelauf_When_OnlyAProbelaufRuns()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        await PlacedActsAsync(planner, gala, "Einmarsch");
        await StartedAsync(regie, gala, trial: true);

        var (_, result) = await GetAsync();

        Assert.Equal(LiveLinkTarget.Evening, result.Target);
        Assert.StartsWith($"/events/{gala}-", result.EventPath);
    }

    [Fact]
    public async Task Should_LeadToTheNextEventsPage_When_OnlyAProbelaufRunsOnAHiddenEvening()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithToday(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var hiddenTonight = ctx.Club.Events.IdOf(HiddenTonight);
        await PlacedActsAsync(planner, hiddenTonight, "Vereinslied");
        await StartedAsync(regie, hiddenTonight, trial: true);

        var (_, result) = await GetAsync();

        Assert.Equal(LiveLinkTarget.EventPage, result.Target);
        Assert.DoesNotContain($"/events/{hiddenTonight}-", result.EventPath);
    }

    [Fact]
    public async Task Should_LeadToTheNextEventsPage_When_NoEveningIsToday()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);

        var (_, result) = await GetAsync();

        Assert.Equal(LiveLinkTarget.EventPage, result.Target);
        Assert.StartsWith($"/events/{ctx.Club.Events.IdOf(Gala)}-", result.EventPath);
    }

    [Fact]
    public async Task Should_LeadToTheEventsList_When_NoEventIsComing()
    {
        var ct = TestContext.Current.CancellationToken;
        await _fixture.BuildAsync(
            builder => builder.Identity(identity => identity.AddAccount("x")),
            ct
        );

        var (_, result) = await GetAsync();

        Assert.Equal(LiveLinkTarget.EventsList, result.Target);
        Assert.Null(result.EventPath);
    }

    [Fact]
    public async Task Should_KeepTheLiveEvening_When_ItRunsPastItsEndTime()
    {
        var ct = TestContext.Current.CancellationToken;
        var yesterday = _fixture.Today.AddDays(-1);
        var ctx = await _fixture.BuildAsync(
            RegieWithGala(_fixture.Today)
                + (
                    (SeedContextBuilder builder) =>
                        builder.Club(club =>
                            club.AddEvent(
                                Yesterday,
                                "Nachtsitzung",
                                ClubClock.At(yesterday, new TimeOnly(19, 11)),
                                "buergerhaus",
                                endsAt: ClubClock.At(yesterday, new TimeOnly(23, 0))
                            )
                        )
                ),
            ct
        );
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var lateEvening = ctx.Club.Events.IdOf(Yesterday);
        await PlacedActsAsync(planner, lateEvening, "Schlusslied");
        await StartedAsync(regie, lateEvening);

        var (_, result) = await GetAsync();

        Assert.Equal(LiveLinkTarget.Evening, result.Target);
        Assert.StartsWith($"/events/{lateEvening}-", result.EventPath);
    }

    private void AtTodays(TimeOnly time) =>
        _fixture.TimeProvider.SetUtcNow(ClubClock.At(_fixture.Today, time));

    private Task<TestResult<GetPublicLiveLinkResponse>> GetAsync() =>
        _fixture.CreateClient().GETAsync<GetPublicLiveLink, GetPublicLiveLinkResponse>();
}
