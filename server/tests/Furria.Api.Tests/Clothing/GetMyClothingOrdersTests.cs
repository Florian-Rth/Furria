using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;

namespace Furria.Api.Tests.Clothing;

public sealed class GetMyClothingOrdersTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public GetMyClothingOrdersTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_ListHerOwnOrdersNewestFirstWithOneWordEach_When_TheMemberOpensHerAccount()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var ctx = await _fixture.BuildAsync(
            builder =>
                WithSecondMember(WardenAndMember(builder))
                    .Clothing(clothing =>
                        HoodieInBlackAndRed(clothing)
                            .AddClothingReceipt(HoodieBlackM, 1)
                            .AddClothingOrder("ready", Member, now.AddDays(-3))
                            .AddClothingOrderLine("ready-line", "ready", HoodieBlackM)
                            .AddClothingOrderLine(
                                "ready-waiting",
                                "ready",
                                HoodieRedM,
                                supply: ClothingSupply.Waiting
                            )
                            .AddClothingOrder("cancelled", Member, now.AddDays(-2))
                            .AddClothingOrderLine(
                                "cancelled-line",
                                "cancelled",
                                HoodieRedM,
                                supply: ClothingSupply.Waiting,
                                state: ClothingOrderLineState.Cancelled
                            )
                            .AddClothingOrder("waiting", Member, now.AddDays(-1))
                            .AddClothingOrderLine(
                                "waiting-line",
                                "waiting",
                                HoodieBlackXxl,
                                supply: ClothingSupply.Waiting
                            )
                            .AddClothingOrder("foreign", SecondMember, now)
                            .AddClothingOrderLine(
                                "foreign-line",
                                "foreign",
                                HoodieRedM,
                                supply: ClothingSupply.Waiting
                            )
                    ),
            ct
        );
        var client = await ctx.Identity.ClientForAsync(Member, ct);

        var (response, result) = await client.GETAsync<
            GetMyClothingOrders,
            GetMyClothingOrdersResponse
        >();

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(
            [
                (ctx.Clothing.Orders.IdOf("waiting"), ClothingOrderStatus.Ordered, 38_00),
                (ctx.Clothing.Orders.IdOf("cancelled"), ClothingOrderStatus.Cancelled, 0),
                (ctx.Clothing.Orders.IdOf("ready"), ClothingOrderStatus.Ready, 70_00),
            ],
            result.Orders.Select(order => (order.ClothingOrderId, order.Status, order.TotalCents))
        );
    }
}
