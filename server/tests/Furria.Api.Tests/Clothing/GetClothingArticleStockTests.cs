using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;

namespace Furria.Api.Tests.Clothing;

public sealed class GetClothingArticleStockTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public GetClothingArticleStockTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_CountOnHandReservedFreeAndWaitingPerVariant_When_TheWardenOpensTheStock()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder =>
                WardenAndMember(builder)
                    .Clothing(clothing =>
                        HoodieInBlackAndRed(clothing)
                            .AddClothingReceipt(HoodieBlackM, 4)
                            .AddClothingOrder(
                                "order",
                                Member,
                                _fixture.TimeProvider.GetUtcNow().AddDays(-1)
                            )
                            .AddClothingOrderLine("black", "order", HoodieBlackM)
                            .AddClothingOrderLine(
                                "red",
                                "order",
                                HoodieRedM,
                                supply: ClothingSupply.Waiting
                            )
                    ),
            ct
        );
        var client = await ctx.Identity.ClientForAsync(Warden, ct);

        var (response, result) = await client.GETAsync<
            GetClothingArticleStock,
            GetClothingArticleStockRequest,
            GetClothingArticleStockResponse
        >(new() { ClothingArticleId = ctx.Clothing.Articles.IdOf(Hoodie) });

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(
            [("M", 4, 1, 3, 0), ("XXL", 0, 0, 0, 0), ("M", 0, 0, 0, 1)],
            result.Variants.Select(variant =>
                (variant.Size, variant.OnHand, variant.Reserved, variant.Free, variant.Waiting)
            )
        );
    }
}
