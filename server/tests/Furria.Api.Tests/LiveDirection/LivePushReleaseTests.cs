using System.Text.Json;
using FastEndpoints;
using Furria.Api.Endpoints.Acts;
using Furria.Api.Endpoints.LiveDirection;
using Furria.Core.LiveDirection;
using Furria.Core.Push;
using Furria.Tests.Common;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.LiveDirection.LiveDirectionSeeds;
using static Furria.Api.Tests.LiveDirection.LiveDirectionSteps;
using static Furria.Api.Tests.Push.SubscribedDevices;
using static Furria.Api.Tests.RunningOrders.RunningOrderSeeds;
using static Furria.Api.Tests.RunningOrders.RunningOrderSteps;

namespace Furria.Api.Tests.LiveDirection;

[SeedsAliases]
public sealed class LivePushReleaseTests : IClassFixture<ApiTestFixture>
{
    private const string Redner = "redner-gruppe";
    private const string Gardetanz = "Gardetanz";
    private const string Rede = "Büttenrede";

    private readonly ApiTestFixture _fixture;

    public LivePushReleaseTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_CallTheFirstActsGroupTenSecondsAfterTheStart_When_TheEveningGoesLive()
    {
        var ct = TestContext.Current.CancellationToken;
        var evening = await EveningAsync(ct);

        var (_, started) = await StartAsync(evening.Regie, evening.GalaId);
        await _fixture.PushesDrainedAsync(ct);

        Assert.Equal(
            [(LivePushKind.Call, evening.GardetanzId)],
            started.WaitingPushes.Select(push => (push.Kind, push.ActId))
        );
        Assert.Empty(ActPushesAt(evening.AnnaDevice));

        await _fixture.LivePushesReleasedAsync(ct);

        var push = Assert.Single(ActPushesAt(evening.AnnaDevice));
        Assert.Equal("Aufstellen: Gardetanz", TitleOf(push));
        Assert.Equal($"/calendar/{evening.GalaId}?sheet=live", UrlOf(push));
        Assert.Empty(ActPushesAt(evening.ClaraDevice));
    }

    [Fact]
    public async Task Should_CallTheNextActsGroup_When_WeiterPutsTheActBeforeItOnStage()
    {
        var ct = TestContext.Current.CancellationToken;
        var evening = await EveningAsync(ct, "Einmarsch", Gardetanz, Rede);
        var started = await StartedAsync(evening.Regie, evening.GalaId);
        await _fixture.LivePushesReleasedAsync(ct);

        var advanced = await AdvancedAsync(evening.Regie, started);
        await _fixture.LivePushesReleasedAsync(ct);

        Assert.Single(ActPushesAt(evening.AnnaDevice));
        Assert.Empty(ActPushesAt(evening.ClaraDevice));

        await AdvancedAsync(evening.Regie, advanced);
        await _fixture.LivePushesReleasedAsync(ct);

        Assert.Equal(["Aufstellen: Büttenrede"], ActPushesAt(evening.ClaraDevice).Select(TitleOf));
    }

    [Fact]
    public async Task Should_StaySilent_When_AnAblaufpunktIsNext()
    {
        var ct = TestContext.Current.CancellationToken;
        var evening = await EveningAsync(ct, "Einmarsch", Gardetanz);

        var (_, started) = await StartAsync(evening.Regie, evening.GalaId);
        await _fixture.LivePushesReleasedAsync(ct);

        Assert.Empty(started.WaitingPushes);
        Assert.Empty(ActPushesAt(evening.AnnaDevice));
    }

    [Fact]
    public async Task Should_DropTheCall_When_ZurueckTakesWeiterBackWithinTheWait()
    {
        var ct = TestContext.Current.CancellationToken;
        var evening = await EveningAsync(ct, "Einmarsch", Gardetanz);
        var started = await StartedAsync(evening.Regie, evening.GalaId);
        await _fixture.LivePushesReleasedAsync(ct);
        var advanced = await AdvancedAsync(evening.Regie, started);

        await BackAsync(evening.Regie, advanced);
        await _fixture.LivePushesReleasedAsync(ct);

        Assert.Empty(ActPushesAt(evening.AnnaDevice));
    }

    [Fact]
    public async Task Should_CallAnActOnce_When_WeiterIsPressedAgainAfterZurueck()
    {
        var ct = TestContext.Current.CancellationToken;
        var evening = await EveningAsync(ct, "Einmarsch", Gardetanz);
        var started = await StartedAsync(evening.Regie, evening.GalaId);
        var advanced = await AdvancedAsync(evening.Regie, started);
        await _fixture.LivePushesReleasedAsync(ct);
        var (_, back) = await BackAsync(evening.Regie, advanced);

        var (_, again) = await NextAsync(evening.Regie, back.Evening!);
        await _fixture.LivePushesReleasedAsync(ct);

        Assert.Empty(again.WaitingPushes);
        Assert.Single(ActPushesAt(evening.AnnaDevice));
    }

    [Fact]
    public async Task Should_TellEveryGroupWhoseNumberChanged_When_TheRegieMovesAnAct()
    {
        var ct = TestContext.Current.CancellationToken;
        var evening = await EveningAsync(ct, "Einmarsch", Gardetanz, Rede);
        var started = await StartedAsync(evening.Regie, evening.GalaId);
        var onStage = await AdvancedAsync(evening.Regie, started);
        await _fixture.LivePushesReleasedAsync(ct);
        _fixture.PushService.Forget();

        await ReplaceUpcomingAsync(evening.Regie, onStage, evening.RedeId, evening.GardetanzId);
        await _fixture.LivePushesReleasedAsync(ct);

        Assert.Equal(["Reihenfolge geändert"], ActPushesAt(evening.AnnaDevice).Select(TitleOf));
        Assert.Equal(
            ["Gardetanz ist jetzt an 3. Stelle – 1. Prunksitzung"],
            ActPushesAt(evening.AnnaDevice).Select(BodyOf)
        );
        Assert.Equal(
            ["Aufstellen: Büttenrede", "Reihenfolge geändert"],
            ActPushesAt(evening.ClaraDevice).Select(TitleOf).Order()
        );
    }

    [Fact]
    public async Task Should_TellNobody_When_AMoveIsUndoneWithinTheWait()
    {
        var ct = TestContext.Current.CancellationToken;
        var evening = await EveningAsync(ct, "Einmarsch", Gardetanz, Rede, "Finale");
        var started = await StartedAsync(evening.Regie, evening.GalaId);
        var onStage = await AdvancedAsync(evening.Regie, started);
        await _fixture.LivePushesReleasedAsync(ct);
        _fixture.PushService.Forget();
        var (_, moved) = await ReplaceUpcomingAsync(
            evening.Regie,
            onStage,
            evening.GardetanzId,
            evening.FinaleId,
            evening.RedeId
        );

        await ReplaceUpcomingAsync(
            evening.Regie,
            moved.Evening!,
            evening.GardetanzId,
            evening.RedeId,
            evening.FinaleId
        );
        await _fixture.LivePushesReleasedAsync(ct);

        Assert.Empty(ActPushesAt(evening.AnnaDevice));
        Assert.Empty(ActPushesAt(evening.ClaraDevice));
    }

    [Fact]
    public async Task Should_TellTheRemovedActsGroup_When_TheRegieTakesItOut()
    {
        var ct = TestContext.Current.CancellationToken;
        var evening = await EveningAsync(ct, "Einmarsch", Rede, Gardetanz);
        var started = await StartedAsync(evening.Regie, evening.GalaId);
        var onStage = await AdvancedAsync(evening.Regie, started);
        await _fixture.LivePushesReleasedAsync(ct);
        _fixture.PushService.Forget();

        await ReplaceUpcomingAsync(evening.Regie, onStage, evening.GardetanzId);
        await _fixture.LivePushesReleasedAsync(ct);

        Assert.Equal(
            ["Büttenrede ist nicht mehr im Ablauf – 1. Prunksitzung"],
            ActPushesAt(evening.ClaraDevice).Select(BodyOf)
        );
        Assert.Equal(
            ["Aufstellen: Gardetanz", "Reihenfolge geändert"],
            ActPushesAt(evening.AnnaDevice).Select(TitleOf).Order()
        );
    }

    [Fact]
    public async Task Should_NameTheRemovedActAndItsGroup_When_ItsOrderChangeWaits()
    {
        var ct = TestContext.Current.CancellationToken;
        var evening = await EveningAsync(ct, "Einmarsch", Rede, Gardetanz);
        var started = await StartedAsync(evening.Regie, evening.GalaId);
        var onStage = await AdvancedAsync(evening.Regie, started);

        var (_, replaced) = await ReplaceUpcomingAsync(evening.Regie, onStage, evening.GardetanzId);

        var waiting = Assert.Single(
            replaced.WaitingPushes,
            push => push.Kind == LivePushKind.OrderChanged && push.ActId == evening.RedeId
        );
        Assert.Equal((Rede, "Redner"), (waiting.ActName, waiting.GroupName));
    }

    [Fact]
    public async Task Should_SkipTheMember_When_SheMutedAuftritte()
    {
        var ct = TestContext.Current.CancellationToken;
        var evening = await EveningAsync(ct);
        await MutedAsync(evening.Ctx, Anna, PushTopic.Appearances, ct);

        await StartAsync(evening.Regie, evening.GalaId);
        await _fixture.LivePushesReleasedAsync(ct);

        Assert.Empty(ActPushesAt(evening.AnnaDevice));
    }

    [Fact]
    public async Task Should_PushOnlyItsStarterAsIfInEveryGroup_When_TheEveningIsAProbelauf()
    {
        var ct = TestContext.Current.CancellationToken;
        var evening = await EveningAsync(ct, "Einmarsch", Rede, Gardetanz);
        var regieDevice = await SubscribedDeviceAsync(
            evening.Ctx,
            Regie,
            $"rita-{Guid.NewGuid():N}",
            ct
        );
        var started = await StartedAsync(evening.Regie, evening.GalaId, trial: true);
        var onStage = await AdvancedAsync(evening.Regie, started);
        await _fixture.LivePushesReleasedAsync(ct);

        await AdvancedAsync(evening.Regie, onStage);
        await _fixture.LivePushesReleasedAsync(ct);

        Assert.Equal(
            ["Probelauf · Aufstellen: Büttenrede", "Probelauf · Aufstellen: Gardetanz"],
            ActPushesAt(regieDevice).Select(TitleOf)
        );
        Assert.Empty(ActPushesAt(evening.AnnaDevice));
        Assert.Empty(ActPushesAt(evening.ClaraDevice));
    }

    [Fact]
    public async Task Should_TellTheGroups_When_APlannerMovesActsWhileLive()
    {
        var ct = TestContext.Current.CancellationToken;
        var evening = await EveningAsync(ct, "Einmarsch", Gardetanz, Rede);
        var started = await StartedAsync(evening.Regie, evening.GalaId);
        await AdvancedAsync(evening.Regie, started);
        await _fixture.LivePushesReleasedAsync(ct);
        _fixture.PushService.Forget();
        var (_, order) = await GetRunningOrderAsync(evening.Planner, evening.GalaId);

        var (response, _) = await SaveAsync(
            evening.Planner,
            evening.GalaId,
            order.Version,
            [Line(evening.ActIds[0], 0), Line(evening.RedeId, 1), Line(evening.GardetanzId, 2)]
        );
        response.EnsureSuccessStatusCode();
        await _fixture.LivePushesReleasedAsync(ct);

        Assert.Equal(
            ["Gardetanz ist jetzt an 3. Stelle – 1. Prunksitzung"],
            ActPushesAt(evening.AnnaDevice).Select(BodyOf)
        );
    }

    [Fact]
    public async Task Should_TellTheWithdrawnActsGroup_When_ItsActIsWithdrawnWhileLive()
    {
        var ct = TestContext.Current.CancellationToken;
        var evening = await EveningAsync(ct, "Einmarsch", Gardetanz, Rede);
        var started = await StartedAsync(evening.Regie, evening.GalaId);
        await AdvancedAsync(evening.Regie, started);
        await _fixture.LivePushesReleasedAsync(ct);
        _fixture.PushService.Forget();

        var response = await evening.Planner.DELETEAsync<
            DeleteActOpenAppearances,
            DeleteActOpenAppearancesRequest
        >(new() { ActId = evening.GardetanzId });
        response.EnsureSuccessStatusCode();
        await _fixture.LivePushesReleasedAsync(ct);

        Assert.Equal(
            ["Gardetanz ist nicht mehr im Ablauf – 1. Prunksitzung"],
            ActPushesAt(evening.AnnaDevice).Select(BodyOf)
        );
        Assert.Equal(
            ["Aufstellen: Büttenrede", "Reihenfolge geändert"],
            ActPushesAt(evening.ClaraDevice).Select(TitleOf).Order()
        );
    }

    [Fact]
    public async Task Should_ShowNoWaitingCall_When_ZurueckTakesWeiterBack()
    {
        var ct = TestContext.Current.CancellationToken;
        var evening = await EveningAsync(ct, "Einmarsch", Gardetanz);
        var started = await StartedAsync(evening.Regie, evening.GalaId);
        var advanced = await AdvancedAsync(evening.Regie, started);

        var (_, back) = await BackAsync(evening.Regie, advanced);

        Assert.Empty(back.WaitingPushes);
    }

    [Fact]
    public async Task Should_DropTheOrderChange_When_TheMovedActIsOnStageBeforeItGoesOut()
    {
        var ct = TestContext.Current.CancellationToken;
        var evening = await EveningAsync(ct, "Einmarsch", Rede, Gardetanz);
        var started = await StartedAsync(evening.Regie, evening.GalaId);
        var onStage = await AdvancedAsync(evening.Regie, started);
        await _fixture.LivePushesReleasedAsync(ct);
        _fixture.PushService.Forget();
        var (_, moved) = await ReplaceUpcomingAsync(
            evening.Regie,
            onStage,
            evening.GardetanzId,
            evening.RedeId
        );

        await AdvancedAsync(evening.Regie, moved.Evening!);
        await _fixture.LivePushesReleasedAsync(ct);

        Assert.DoesNotContain(
            "Reihenfolge geändert",
            ActPushesAt(evening.AnnaDevice).Select(TitleOf)
        );
    }

    [Fact]
    public async Task Should_TellEveryoneWhoSeesTheEvening_When_ItGoesLive()
    {
        var ct = TestContext.Current.CancellationToken;
        var evening = await EveningAsync(ct);

        await StartAsync(evening.Regie, evening.GalaId);
        await _fixture.PushesDrainedAsync(ct);

        Assert.Empty(StartPushesAt(evening.MiaDevice));

        await _fixture.LivePushesReleasedAsync(ct);

        var push = Assert.Single(StartPushesAt(evening.MiaDevice));
        Assert.Equal("Jetzt live: 1. Prunksitzung", TitleOf(push));
        Assert.Equal($"/calendar/{evening.GalaId}?sheet=live", UrlOf(push));
        Assert.Single(StartPushesAt(evening.AnnaDevice));
    }

    [Fact]
    public async Task Should_TellNobodyTheEveningIsLive_When_ZurueckTakesTheStartBackWithinTheWait()
    {
        var ct = TestContext.Current.CancellationToken;
        var evening = await EveningAsync(ct);
        var started = await StartedAsync(evening.Regie, evening.GalaId);

        await BackAsync(evening.Regie, started);
        await _fixture.LivePushesReleasedAsync(ct);

        Assert.Empty(StartPushesAt(evening.MiaDevice));
    }

    [Fact]
    public async Task Should_SkipTheMember_When_SheMutedLive()
    {
        var ct = TestContext.Current.CancellationToken;
        var evening = await EveningAsync(ct);
        await MutedAsync(evening.Ctx, Mia, PushTopic.LiveEvenings, ct);

        await StartAsync(evening.Regie, evening.GalaId);
        await _fixture.LivePushesReleasedAsync(ct);

        Assert.Empty(StartPushesAt(evening.MiaDevice));
        Assert.Single(StartPushesAt(evening.AnnaDevice));
    }

    [Fact]
    public async Task Should_TellOnlyItsStarterTheEveningIsLive_When_TheEveningIsAProbelauf()
    {
        var ct = TestContext.Current.CancellationToken;
        var evening = await EveningAsync(ct);
        var regieDevice = await SubscribedDeviceAsync(
            evening.Ctx,
            Regie,
            $"rita-{Guid.NewGuid():N}",
            ct
        );

        await StartAsync(evening.Regie, evening.GalaId, trial: true);
        await _fixture.LivePushesReleasedAsync(ct);

        Assert.Equal(
            ["Probelauf · Jetzt live: 1. Prunksitzung"],
            StartPushesAt(regieDevice).Select(TitleOf)
        );
        Assert.Empty(StartPushesAt(evening.MiaDevice));
    }

    [Fact]
    public async Task Should_ShowOnlyCallsAsWaiting_When_TheEveningGoesLive()
    {
        var ct = TestContext.Current.CancellationToken;
        var evening = await EveningAsync(ct);

        var (_, started) = await StartAsync(evening.Regie, evening.GalaId);

        Assert.All(started.WaitingPushes, push => Assert.Equal(LivePushKind.Call, push.Kind));
    }

    private IReadOnlyList<JsonElement> ActPushesAt(string device) =>
        [.. PushesAt(_fixture, device).Where(push => !IsStartPush(push))];

    private IReadOnlyList<JsonElement> StartPushesAt(string device) =>
        [.. PushesAt(_fixture, device).Where(IsStartPush)];

    private static bool IsStartPush(JsonElement push) =>
        (push.GetProperty("tag").GetString() ?? "").EndsWith("-start", StringComparison.Ordinal);

    private static string TitleOf(JsonElement push) => push.GetProperty("title").GetString() ?? "";

    private static string BodyOf(JsonElement push) => push.GetProperty("body").GetString() ?? "";

    private async Task<LiveEveningSetup> EveningAsync(CancellationToken ct, params string[] names)
    {
        IReadOnlyList<string> acts = names.Length == 0 ? [Gardetanz, "Finale"] : names;
        var ctx = await _fixture.BuildAsync(
            RegieWithFollowers(_fixture.Today)
                + (
                    builder =>
                        builder
                            .Identity(identity => identity.AddAccount(Clara))
                            .Groups(groups =>
                                groups
                                    .AddGroup(Redner, "Redner")
                                    .AddGroupMembership(
                                        "clara-redner",
                                        Redner,
                                        Clara,
                                        _fixture.Today.AddDays(-100)
                                    )
                            )
                ),
            ct
        );
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        var groupOf = new Dictionary<string, int>
        {
            [Gardetanz] = ctx.Groups.Groups.IdOf(Garde),
            [Rede] = ctx.Groups.Groups.IdOf(Redner),
        };
        var actIds = new List<int>();
        foreach (var name in acts)
            actIds.Add(
                await CreateActAsync(
                    planner,
                    name,
                    groupOf.TryGetValue(name, out var groupId) ? groupId : null
                )
            );
        var galaId = ctx.Club.Events.IdOf(Gala);
        await SavedAsync(
            planner,
            galaId,
            null,
            [.. actIds.Select((actId, position) => Line(actId, position))]
        );

        return new LiveEveningSetup
        {
            Ctx = ctx,
            Planner = planner,
            Regie = await ctx.Identity.ClientForAsync(Regie, ct),
            GalaId = galaId,
            ActIds = actIds,
            ActNames = acts,
            AnnaDevice = await SubscribedDeviceAsync(ctx, Anna, $"anna-{Guid.NewGuid():N}", ct),
            ClaraDevice = await SubscribedDeviceAsync(ctx, Clara, $"clara-{Guid.NewGuid():N}", ct),
            MiaDevice = await SubscribedDeviceAsync(ctx, Mia, $"mia-{Guid.NewGuid():N}", ct),
        };
    }

    private sealed record LiveEveningSetup
    {
        public required SeededContext Ctx { get; init; }

        public required HttpClient Planner { get; init; }

        public required HttpClient Regie { get; init; }

        public required int GalaId { get; init; }

        public required IReadOnlyList<int> ActIds { get; init; }

        public required IReadOnlyList<string> ActNames { get; init; }

        public required string AnnaDevice { get; init; }

        public required string ClaraDevice { get; init; }

        public required string MiaDevice { get; init; }

        public int GardetanzId => IdOf(Gardetanz);

        public int RedeId => IdOf(Rede);

        public int FinaleId => IdOf("Finale");

        private int IdOf(string name) => ActIds[ActNames.ToList().IndexOf(name)];
    }
}
