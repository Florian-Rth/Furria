using System.Net;
using System.Net.Http.Json;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;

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
