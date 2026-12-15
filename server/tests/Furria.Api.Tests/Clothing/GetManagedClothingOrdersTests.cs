using System.Net;
using System.Net.Http.Json;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingBatchSteps;
using static Furria.Api.Tests.Clothing.ClothingCast;
using static Furria.Api.Tests.Clothing.ClothingStockSteps;

namespace Furria.Api.Tests.Clothing;

public sealed class GetManagedClothingOrdersTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public GetManagedClothingOrdersTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Theory]
    [InlineData(ClothingOrderFilter.Open, new[] { "mira-ready", "jonas-waiting" })]
    [InlineData(ClothingOrderFilter.Waiting, new[] { "jonas-waiting" })]
    [InlineData(ClothingOrderFilter.Ready, new[] { "mira-ready" })]
    [InlineData(ClothingOrderFilter.Cancelled, new[] { "mira-cancelled" })]
    [InlineData(ClothingOrderFilter.HandedOut, new string[0])]
    public async Task Should_ListTheOrdersWithAMatchingLine_When_TheWardenFiltersTheQueue(
        ClothingOrderFilter filter,
        string[] expectedOrders
    )
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);
        var client = await ctx.Identity.ClientForAsync(Warden, ct);

        var (response, result) = await client.GETAsync<
            GetManagedClothingOrders,
            GetManagedClothingOrdersRequest,
            GetManagedClothingOrdersResponse
        >(new() { Filter = filter });

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(
            expectedOrders.Select(ctx.Clothing.Orders.IdOf),
            result.Orders.Select(order => order.ClothingOrderId)
        );
    }

    [Fact]
    public async Task Should_ListBatchOrdersAsWaiting_When_TheirLinesHaveNoUnitYet()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var ctx = await _fixture.BuildAsync(
            builder => HoodieBatchWithTwoLines(builder, now, now.AddDays(2)),
            ct
        );
        var client = await ctx.Identity.ClientForAsync(Warden, ct);

        var (_, result) = await client.GETAsync<
            GetManagedClothingOrders,
            GetManagedClothingOrdersRequest,
            GetManagedClothingOrdersResponse
        >(new() { Filter = ClothingOrderFilter.Waiting });

        Assert.Equal(
            [ctx.Clothing.Orders.IdOf(OlderOrder), ctx.Clothing.Orders.IdOf(NewerOrder)],
            result.Orders.Select(order => order.ClothingOrderId)
        );
    }

    [Fact]
    public async Task Should_KeepAHandedOutOrderInTheQueue_When_ItStillOwesMoney()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildHandedOutAsync(ct);
        var client = await ctx.Identity.ClientForAsync(Warden, ct);

        var (_, result) = await client.GETAsync<
            GetManagedClothingOrders,
            GetManagedClothingOrdersRequest,
            GetManagedClothingOrdersResponse
        >(new() { Filter = ClothingOrderFilter.Open });

        Assert.Equal(
            [ctx.Clothing.Orders.IdOf("owing")],
            result.Orders.Select(order => order.ClothingOrderId)
        );
    }

    [Fact]
    public async Task Should_NameWhoOrdered_When_TheWardenListsOpenOrders()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);
        var client = await ctx.Identity.ClientForAsync(Warden, ct);

        var (_, result) = await client.GETAsync<
            GetManagedClothingOrders,
            GetManagedClothingOrdersRequest,
            GetManagedClothingOrdersResponse
        >(new() { Filter = ClothingOrderFilter.Open });

        Assert.Equal(
            [("Mira", "Maier"), ("Jonas", "Jung")],
            result.Orders.Select(order => (order.Person!.FirstName, order.Person.LastName))
        );
    }

    [Fact]
    public async Task Should_ListOnlyOrdersWithAPieceOnHandAwaitingPrint_When_TheWardenFiltersToPrint()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder =>
                PrintSteps
                    .WardenMemberAndShirt(builder)
                    .Clothing(clothing => clothing.AddClothingReceipt(PrintSteps.ShirtM, 2)),
            ct
        );
        var shirt = await DesignSteps.PersonalisableShirtAsync(ctx, ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var design = DesignSteps.NameOnTheBack(shirt);
        var onHand = await DesignSteps.OrderDesignAsync(member, shirt, design);
        var printed = await DesignSteps.OrderDesignAsync(member, shirt, design);
        await DesignSteps.OrderDesignAsync(member, shirt, design);
        var printedLine = (await DesignSteps.MyLinesAsync(member, printed))[0];
        await DesignSteps.PrintedAsync(warden, printedLine.ClothingOrderLineId);

        var (response, result) = await warden.GETAsync<
            GetManagedClothingOrders,
            GetManagedClothingOrdersRequest,
            GetManagedClothingOrdersResponse
        >(new() { Filter = ClothingOrderFilter.ToPrint });

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal([onHand], result.Orders.Select(order => order.ClothingOrderId));
        Assert.Null(result.NextCursor);
    }

    [Fact]
    public async Task Should_ReadTheFilterAsTheClubAppSpellsIt_When_ItComesInCamelCase()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);
        var client = await ctx.Identity.ClientForAsync(Warden, ct);

        var response = await client.GetAsync("/api/manage/clothing/orders?filter=handedOut", ct);
        var result = await response.Content.ReadFromJsonAsync<GetManagedClothingOrdersResponse>(ct);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Empty(result!.Orders);
    }

    [Theory]
    [InlineData(ClothingOrderFilter.Open)]
    [InlineData(ClothingOrderFilter.Waiting)]
    public async Task Should_ReturnTheWholeQueueOldestFirst_When_TheFilterIsAQueueFilter(
        ClothingOrderFilter filter
    )
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildWaitingQueueAsync(ct);
        var client = await ctx.Identity.ClientForAsync(Warden, ct);

        var page = await PageAsync(client, filter, null, ct);

        Assert.Equal(
            new[] { "first", "second", "third" }.Select(ctx.Clothing.Orders.IdOf),
            page.Orders.Select(order => order.ClothingOrderId)
        );
        Assert.Null(page.NextCursor);
    }

    [Theory]
    [InlineData("open")]
    [InlineData("waiting")]
    [InlineData("ready")]
    public async Task Should_ReturnBadRequest_When_AQueueFilterIsAskedForACursor(string filter)
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildWaitingQueueAsync(ct, ClothingOrderLineState.Cancelled);
        var client = await ctx.Identity.ClientForAsync(Warden, ct);
        var history = await PageAsync(client, ClothingOrderFilter.Cancelled, null, ct);

        var response = await client.GetAsync(
            $"/api/manage/clothing/orders?filter={filter}&cursor={history.NextCursor}",
            ct
        );

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Should_PageTheHistoryNewestFirst_When_TheWardenFollowsTheCursor()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildWaitingQueueAsync(ct, ClothingOrderLineState.Cancelled);
        var client = await ctx.Identity.ClientForAsync(Warden, ct);

        var first = await PageAsync(client, ClothingOrderFilter.Cancelled, null, ct);
        var second = await PageAsync(client, ClothingOrderFilter.Cancelled, first.NextCursor, ct);

        Assert.Equal(
            new[] { "third", "second", "first" }.Select(ctx.Clothing.Orders.IdOf),
            first.Orders.Concat(second.Orders).Select(order => order.ClothingOrderId)
        );
        Assert.Null(second.NextCursor);
    }

    [Fact]
    public async Task Should_ReturnBadRequest_When_TheCursorIsNotOneTheServerHandedOut()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildWaitingQueueAsync(ct);
        var client = await ctx.Identity.ClientForAsync(Warden, ct);

        var response = await client.GetAsync(
            "/api/manage/clothing/orders?filter=cancelled&cursor=bogus",
            ct
        );

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    private static async Task<GetManagedClothingOrdersResponse> PageAsync(
        HttpClient client,
        ClothingOrderFilter filter,
        string? cursor,
        CancellationToken ct
    )
    {
        var (response, result) = await client.GETAsync<
            GetManagedClothingOrders,
            GetManagedClothingOrdersRequest,
            GetManagedClothingOrdersResponse
        >(
            new()
            {
                Filter = filter,
                Cursor = cursor,
                Limit = 2,
            }
        );
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return result;
    }

    private Task<SeededContext> BuildWaitingQueueAsync(
        CancellationToken ct,
        ClothingOrderLineState state = ClothingOrderLineState.Open
    )
    {
        var now = _fixture.TimeProvider.GetUtcNow();
        return _fixture.BuildAsync(
            builder =>
                WardenAndMember(builder)
                    .Clothing(clothing =>
                        HoodieInBlackAndRed(clothing)
                            .AddClothingOrder("first", Member, now.AddDays(-3))
                            .AddClothingOrderLine(
                                "first-line",
                                "first",
                                HoodieRedM,
                                supply: ClothingSupply.Waiting,
                                state: state
                            )
                            .AddClothingOrder("second", Member, now.AddDays(-2))
                            .AddClothingOrderLine(
                                "second-line",
                                "second",
                                HoodieRedM,
                                supply: ClothingSupply.Waiting,
                                state: state
                            )
                            .AddClothingOrder("third", Member, now.AddDays(-1))
                            .AddClothingOrderLine(
                                "third-line",
                                "third",
                                HoodieRedM,
                                supply: ClothingSupply.Waiting,
                                state: state
                            )
                    ),
            ct
        );
    }

    private Task<SeededContext> BuildHandedOutAsync(CancellationToken ct)
    {
        var now = _fixture.TimeProvider.GetUtcNow();
        return _fixture.BuildAsync(
            builder =>
                WardenAndMember(builder)
                    .Clothing(clothing =>
                        HoodieInBlackAndRed(clothing)
                            .AddClothingOrder("owing", Member, now.AddDays(-3))
                            .AddClothingOrderLine(
                                "owing-line",
                                "owing",
                                HoodieBlackM,
                                state: ClothingOrderLineState.HandedOut
                            )
                            .AddClothingOrderLine(
                                "owing-cancelled-line",
                                "owing",
                                HoodieRedM,
                                state: ClothingOrderLineState.Cancelled
                            )
                            .AddClothingPayment("owing-part", "owing", 10_00)
                            .AddClothingPayment(
                                "owing-undone",
                                "owing",
                                ClothingSeedBuilder.DefaultBasePriceCents,
                                isUndone: true
                            )
                            .AddClothingOrder("settled", Member, now.AddDays(-2))
                            .AddClothingOrderLine(
                                "settled-line",
                                "settled",
                                HoodieBlackM,
                                state: ClothingOrderLineState.HandedOut
                            )
                            .AddClothingOrderLine(
                                "settled-cancelled-line",
                                "settled",
                                HoodieRedM,
                                state: ClothingOrderLineState.Cancelled
                            )
                            .AddClothingPayment(
                                "settled-payment",
                                "settled",
                                ClothingSeedBuilder.DefaultBasePriceCents
                            )
                    ),
            ct
        );
    }

    private Task<SeededContext> BuildAsync(CancellationToken ct)
    {
        var now = _fixture.TimeProvider.GetUtcNow();
        return _fixture.BuildAsync(
            builder =>
                WithSecondMember(WardenAndMember(builder))
                    .Clothing(clothing =>
                        HoodieInBlackAndRed(clothing)
                            .AddClothingReceipt(HoodieBlackM, 1)
                            .AddClothingOrder("mira-ready", Member, now.AddDays(-3))
                            .AddClothingOrderLine("ready-line", "mira-ready", HoodieBlackM)
                            .AddClothingOrder("jonas-waiting", SecondMember, now.AddDays(-2))
                            .AddClothingOrderLine(
                                "waiting-line",
                                "jonas-waiting",
                                HoodieRedM,
                                supply: ClothingSupply.Waiting
                            )
                            .AddClothingOrder("mira-cancelled", Member, now.AddDays(-1))
                            .AddClothingOrderLine(
                                "cancelled-line",
                                "mira-cancelled",
                                HoodieRedM,
                                supply: ClothingSupply.Waiting,
                                state: ClothingOrderLineState.Cancelled
                            )
                    ),
            ct
        );
    }
}
