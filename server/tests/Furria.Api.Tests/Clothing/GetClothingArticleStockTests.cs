using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingBatchSteps;
using static Furria.Api.Tests.Clothing.ClothingCast;
using static Furria.Api.Tests.Clothing.ClothingStockSteps;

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

    [Fact]
    public async Task Should_CountBatchLinesAsWaitingAndInBatch_When_TheirArticleIsInABatch()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var ctx = await _fixture.BuildAsync(
            builder =>
                HoodieBatchWithTwoLines(builder, now, now.AddDays(2))
                    .Clothing(clothing =>
                        clothing
                            .AddClothingOrder("late", Member, now.AddHours(-1))
                            .AddClothingOrderLine(
                                "late-line",
                                "late",
                                HoodieRedM,
                                supply: ClothingSupply.Waiting
                            )
                    ),
            ct
        );
        var client = await ctx.Identity.ClientForAsync(Warden, ct);

        var (_, result) = await client.GETAsync<
            GetClothingArticleStock,
            GetClothingArticleStockRequest,
            GetClothingArticleStockResponse
        >(new() { ClothingArticleId = ctx.Clothing.Articles.IdOf(Hoodie) });

        Assert.Equal(
            [("Schwarz", "M", 2, 2), ("Schwarz", "XXL", 0, 0), ("Rot", "M", 1, 0)],
            result.Variants.Select(variant =>
                (variant.ColourName, variant.Size, variant.Waiting, variant.InBatch)
            )
        );
    }
}
