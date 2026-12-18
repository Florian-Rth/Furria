using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Push;
using Furria.Api.Tests.Clothing;
using Furria.Application.Authorization;
using Furria.Core.Push;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.BeerList.BeerListCast;
using static Furria.Api.Tests.LiveDirection.LiveDirectionSeeds;
using static Furria.Api.Tests.RunningOrders.RunningOrderSeeds;
using static Furria.Api.Tests.RunningOrders.RunningOrderSteps;

namespace Furria.Api.Tests.Push;

public sealed class GetMyPushTopicsTests : IClassFixture<ApiTestFixture>
{
    private const string GroupOnly = "gina";
    private const string Trainer = "tina";
    private const string Reader = "rolf";
    private const string Outsider = "nora";
    private const string PersonlessLogin = "technik";

    private static readonly DateOnly JoinedIn2017 = new(2017, 9, 1);
    private static readonly DateTimeOffset LongAgo = new(2026, 1, 10, 12, 0, 0, TimeSpan.Zero);

    private readonly ApiTestFixture _fixture;

    public GetMyPushTopicsTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_OfferOnlyTheCalendarLiveAndClothingTopics_When_ThePersonOnlyBelongsToAGroup()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);

        var topics = await TopicsOfAsync(ctx, GroupOnly, ct);

        Assert.Equal(
            [
                PushTopic.Invitations,
                PushTopic.Changes,
                PushTopic.Reminders,
                PushTopic.LiveEvenings,
                PushTopic.ClothingOrders,
            ],
            [.. topics.Select(setting => setting.Topic)]
        );
    }

    [Fact]
    public async Task Should_OfferAushangTopicsOnly_When_ThePersonReadsTheClubWithoutBelongingToIt()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);

        var topics = await TopicsOfAsync(ctx, Reader, ct);

        Assert.Equal(
            [PushTopic.Reminders, PushTopic.Announcements, PushTopic.ClothingOrders],
            [.. topics.Select(setting => setting.Topic)]
        );
    }

    [Theory]
    [InlineData(Outsider)]
    [InlineData(PersonlessLogin)]
    public async Task Should_OfferNothing_When_TheAccountCouldNeverBePushed(string alias)
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);

        Assert.Empty(await TopicsOfAsync(ctx, alias, ct));
    }

    [Fact]
    public async Task Should_OfferAuftritte_When_ThePersonDancesInAGroupWithAnAct()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            RegieWithGala(_fixture.Today)
                + (builder => builder.Identity(identity => identity.AddAccount(Anna))),
            ct
        );
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        await CreateActAsync(planner, "Gardetanz", ctx.Groups.Groups.IdOf(Garde));

        var topics = await TopicsOfAsync(ctx, Anna, ct);

        Assert.Contains(PushTopic.Appearances, topics.Select(setting => setting.Topic));
    }

    [Fact]
    public async Task Should_OfferAuftritteAndLive_When_TheAccountRunsTheLiveDirection()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);

        var topics = await TopicsOfAsync(ctx, Regie, ct);

        Assert.Equal(
            [PushTopic.Appearances, PushTopic.LiveEvenings, PushTopic.ClothingOrders],
            [.. topics.Select(setting => setting.Topic)]
        );
    }

    [Fact]
    public async Task Should_KeepAuftritteAndLiveOutOfTheListReleasedBuildsRead_When_TheyAreOffered()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(RegieWithGala(_fixture.Today), ct);
        var client = await ctx.Identity.ClientForAsync(Regie, ct);

        var (_, result) = await client.GETAsync<GetMyPushTopics, GetMyPushTopicsResponse>();

        Assert.Empty(result.Topics);
        Assert.Equal(
            [PushTopic.Appearances, PushTopic.LiveEvenings, PushTopic.ClothingOrders],
            [.. result.NewerTopics.Select(setting => setting.Topic)]
        );
    }

    [Fact]
    public async Task Should_OfferTheClothingDeskOnlyToNewerBuilds_When_TheAccountKeepsTheClothingStore()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => ClothingCast.WardenAndMember(builder), ct);
        var client = await ctx.Identity.ClientForAsync(ClothingCast.Warden, ct);

        var (_, result) = await client.GETAsync<GetMyPushTopics, GetMyPushTopicsResponse>();

        Assert.Empty(result.Topics);
        Assert.Equal(
            [PushTopic.ClothingOrders, PushTopic.ClothingDesk],
            [.. result.NewerTopics.Select(setting => setting.Topic)]
        );
    }

    private static async Task<IReadOnlyList<PushTopicSettingDto>> TopicsOfAsync(
        SeededContext ctx,
        string alias,
        CancellationToken ct
    )
    {
        var client = await ctx.Identity.ClientForAsync(alias, ct);
        var (response, result) = await client.GETAsync<GetMyPushTopics, GetMyPushTopicsResponse>();
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        return [.. result.Topics, .. result.NewerTopics];
    }

    private Task<SeededContext> BuildAsync(CancellationToken ct) =>
        _fixture.BuildAsync(
            builder =>
                WardenAndDrinker(builder)
                    .Identity(identity =>
                        identity
                            .AddPerson(GroupOnly, "Gina", "Garde")
                            .AddAccount(GroupOnly)
                            .AddPerson(Reader, "Rolf", "Revisor")
                            .AddAccount(Reader)
                            .AddPerson(Outsider, "Nora", "Neu")
                            .AddAccount(Outsider)
                            .AddAccount(PersonlessLogin)
                            .AddPerson(Trainer, "Tina", "Trainerin")
                            .AddAccount(Trainer)
                    )
                    .Groups(groups =>
                        groups
                            .AddGroup("tanzgarde", "Tanzgarde")
                            .AddGroupMembership(
                                "gina-tanzgarde",
                                "tanzgarde",
                                GroupOnly,
                                JoinedIn2017
                            )
                            .AddGroupAdmin("tina-tanzgarde", "tanzgarde", Trainer)
                    )
                    .Roles(roles =>
                        roles.AddRoleWithHolder(
                            "kassenpruefer",
                            "rolf-kassenpruefer",
                            "Kassenprüfer",
                            Reader,
                            FurriaPermissions.ClubRead
                        )
                    )
                    .BeerList(beerList =>
                        beerList
                            .AddBeerPot(Pot, Warden, openedAt: LongAgo)
                            .AddBeerCrates(Pot, Drinker, 1, LongAgo.AddDays(1))
                    ),
            ct
        );
}
