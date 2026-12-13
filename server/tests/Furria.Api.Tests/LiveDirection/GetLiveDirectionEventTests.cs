using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Acts;
using Furria.Application.LiveDirection;
using Furria.Core.Club;
using Furria.Core.LiveDirection;
using Furria.Core.RunningOrders;
using Furria.Tests.Common;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.LiveDirection.LiveDirectionSeeds;
using static Furria.Api.Tests.LiveDirection.LiveDirectionSteps;
using static Furria.Api.Tests.RunningOrders.RunningOrderSeeds;
using static Furria.Api.Tests.RunningOrders.RunningOrderSteps;

namespace Furria.Api.Tests.LiveDirection;

[SeedsAliases]
public sealed class GetLiveDirectionEventTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public GetLiveDirectionEventTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_ShowTheOrderWithNothingMarked_When_TheEveningIsNotLive()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        var acts = await PlacedActsAsync(planner, gala, "Einmarsch", "Finale");

        var (response, result) = await GetEventAsync(regie, gala);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(LiveDirectionEventState.CanGoLive, result.State);
        Assert.Null(result.Evening);
        Assert.Equal(acts, result.Lines.Select(line => line.ActId));
        Assert.All(result.Lines, line => Assert.Equal(LiveLineState.Coming, line.State));
    }

    [Fact]
    public async Task Should_OfferOnlyAProbelauf_When_TheEventIsInPreparation()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        var hidden = ctx.Club.Events.IdOf(Hidden);
        await PlacedActsAsync(planner, hidden, "Einmarsch");

        var (_, result) = await GetEventAsync(regie, hidden);

        Assert.Equal(LiveDirectionEventState.TrialOnly, result.State);
    }

    [Fact]
    public async Task Should_SayThereIsNoOrder_When_NoActIsPlaced()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);

        var (_, result) = await GetEventAsync(regie, gala);

        Assert.Equal(LiveDirectionEventState.NoOrder, result.State);
        Assert.Empty(result.Lines);
    }

    [Fact]
    public async Task Should_ShowThePlannersFindingsOverTheLiveOrder_When_TwoKeptApartActsFollow()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today) + HonoursKeptApart, ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        var honour = ctx.Groups.ActKinds.IdOf(Honour);
        var jubilare = await CreateActAsync(planner, "Ehrung der Jubilare", actKindId: honour);
        var orden = await CreateActAsync(planner, "Ordensverleihung", actKindId: honour);
        var rede = await CreateActAsync(planner, "Rede");
        await SavedAsync(planner, gala, null, [Line(jubilare, 0), Line(rede, 1), Line(orden, 2)]);
        var evening = await StartedAsync(regie, gala, trial: true);
        await ReplaceUpcomingAsync(regie, evening, jubilare, orden, rede);

        var (_, result) = await GetEventAsync(regie, gala);

        var finding = Assert.Single(result.Review.Findings);
        Assert.Equal((FindingKind.MustRuleBroken, (int?)honour), (finding.Kind, finding.ActKindId));
        Assert.Equal([jubilare, orden], finding.ActIds);
        Assert.Equal(honour, Assert.Single(result.Review.SpreadKinds).ActKindId);
    }

    [Fact]
    public async Task Should_OfferOnlyActsThePlannersCouldPlace_When_TheRegieLooksForActsToAdd()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var regie = await ctx.Identity.ClientForAsync(Regie, ct);
        var gala = ctx.Club.Events.IdOf(Gala);
        var garde = ctx.Groups.Groups.IdOf(Garde);
        var acts = await PlacedActsAsync(planner, gala, "Einmarsch");
        var tombola = await CreateActAsync(planner, "Tombola");
        var gardetanz = await CreateActAsync(planner, "Gardetanz", garde);
        var archived = await CreateActAsync(planner, "Alte Rede");
        await planner.PUTAsync<PutActArchived, PutActArchivedRequest>(
            new() { ActId = archived, Archived = true }
        );
        await CreateActAsync(
            planner,
            "Gardetanz nächste Session",
            garde,
            sessionYear: ClubSession.RelevantYearOf(_fixture.Today) + 1
        );

        var (_, result) = await GetEventAsync(regie, gala);

        Assert.Equal([gardetanz, tombola], result.AddableActs.Select(act => act.ActId));
        Assert.Equal(
            ["Anna", "Dora"],
            result.AddableActs[0].Cast.Select(person => person.FirstName)
        );
        Assert.DoesNotContain(result.AddableActs, act => act.ActId == acts[0]);
    }
}
