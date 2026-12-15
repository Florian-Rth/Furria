using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;

namespace Furria.Api.Tests.Clothing;

public sealed class GetMyClothingOrderByIdTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public GetMyClothingOrderByIdTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_ShowEachPieceWithItsFrozenPriceAndWhetherItIsReady_When_TheMemberOpensHerOrder()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);

        var (response, result) = await ReadAsync(ctx, Member, ct);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(ClothingOrderStatus.PartlyReady, result.Order.Status);
        Assert.Equal(
            [
                ("M", 35_00, ClothingSupply.Stock, true, false),
                ("XXL", 38_00, ClothingSupply.Waiting, false, true),
            ],
            result.Order.Lines.Select(line =>
                (
                    line.Size,
                    line.UnitPriceCents,
                    line.Supply,
                    line.IsReady,
                    line.IsCancellableByMember
                )
            )
        );
    }

    [Fact]
    public async Task Should_ReturnNotFound_When_TheOrderIsSomeoneElses()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);

        var (response, _) = await ReadAsync(ctx, Warden, ct);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    private static async Task<(HttpResponseMessage, GetMyClothingOrderByIdResponse)> ReadAsync(
        SeededContext ctx,
        string personAlias,
        CancellationToken ct
    )
    {
        var client = await ctx.Identity.ClientForAsync(personAlias, ct);
        var (response, result) = await client.GETAsync<
            GetMyClothingOrderById,
            GetMyClothingOrderByIdRequest,
            GetMyClothingOrderByIdResponse
        >(new() { ClothingOrderId = ctx.Clothing.Orders.IdOf("order") });
        return (response, result);
    }

    private Task<SeededContext> BuildAsync(CancellationToken ct) =>
        _fixture.BuildAsync(
            builder =>
                WardenAndMember(builder)
                    .Identity(identity => identity.AddMembership("greta-first", Warden))
                    .Clothing(clothing =>
                        HoodieInBlackAndRed(clothing)
                            .AddClothingReceipt(HoodieBlackM, 1)
                            .AddClothingOrder(
                                "order",
                                Member,
                                _fixture.TimeProvider.GetUtcNow().AddDays(-1)
                            )
                            .AddClothingOrderLine("m", "order", HoodieBlackM)
                            .AddClothingOrderLine(
                                "xxl",
                                "order",
                                HoodieBlackXxl,
                                supply: ClothingSupply.Waiting
                            )
                    ),
            ct
        );
}
