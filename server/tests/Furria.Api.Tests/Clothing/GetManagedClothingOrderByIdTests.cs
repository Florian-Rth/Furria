using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;

namespace Furria.Api.Tests.Clothing;

public sealed class GetManagedClothingOrderByIdTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public GetManagedClothingOrderByIdTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_ShowWhoOrderedAndWhoCancelledWhat_When_TheWardenOpensAnOrder()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder =>
                WardenAndMember(builder)
                    .Clothing(clothing =>
                        HoodieInBlackAndRed(clothing)
                            .AddClothingOrder(
                                "order",
                                Member,
                                _fixture.TimeProvider.GetUtcNow().AddDays(-1)
                            )
                            .AddClothingOrderLine(
                                "red",
                                "order",
                                HoodieRedM,
                                supply: ClothingSupply.Waiting
                            )
                            .AddClothingOrderLine(
                                "black",
                                "order",
                                HoodieBlackM,
                                supply: ClothingSupply.Waiting
                            )
                    ),
            ct
        );
        var client = await ctx.Identity.ClientForAsync(Warden, ct);
        await client.POSTAsync<CancelClothingOrderLine, CancelClothingOrderLineRequest>(
            new() { ClothingOrderLineId = ctx.Clothing.Lines.IdOf("red") }
        );

        var (response, result) = await client.GETAsync<
            GetManagedClothingOrderById,
            GetManagedClothingOrderByIdRequest,
            GetManagedClothingOrderByIdResponse
        >(new() { ClothingOrderId = ctx.Clothing.Orders.IdOf("order") });

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("Mira", result.Order.Person!.FirstName);
        Assert.Equal(
            [
                ("Schwarz", ClothingOrderLineState.Open, (string?)null),
                ("Rot", ClothingOrderLineState.Cancelled, "Greta"),
            ],
            result.Order.Lines.Select(line =>
                (line.ColourName, line.State, line.CancelledBy?.FirstName)
            )
        );
    }
}
