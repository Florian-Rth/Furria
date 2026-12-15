using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;
using static Furria.Api.Tests.Clothing.ClothingStockSteps;

namespace Furria.Api.Tests.Clothing;

public sealed class PostClothingReceiptTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public PostClothingReceiptTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_ServeTheOldestWaitingLineFirst_When_TheWardenBooksAReceipt()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var ctx = await _fixture.BuildAsync(builder => TwoWaitingForBlackM(builder, now), ct);
        var blackM = ctx.Clothing.Variants.IdOf(HoodieBlackM);

        var response = await ReceiveAsync(ctx, blackM, 1, ct);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx
            .Expected.ClothingVariant(blackM)
            .ToHaveMovements((ClothingStockMovementKind.Receipt, 1))
            .ClothingOrderLine(ctx.Clothing.Lines.IdOf(OlderLine))
            .ToBe(ClothingSupply.Stock, true, ClothingOrderLineState.Open, now)
            .ClothingOrderLine(ctx.Clothing.Lines.IdOf(NewerLine))
            .ToBe(ClothingSupply.Waiting, false, ClothingOrderLineState.Open, null)
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_PutTheSurplusOnTheShelf_When_MoreArrivesThanIsWaitedFor()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder => TwoWaitingForBlackM(builder, _fixture.TimeProvider.GetUtcNow()),
            ct
        );
        var blackM = ctx.Clothing.Variants.IdOf(HoodieBlackM);

        var response = await ReceiveAsync(ctx, blackM, 5, ct);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx
            .Expected.ClothingVariant(blackM)
            .ToStandAt(onHand: 5, reserved: 2)
            .AssertAsync(ct);
    }

    private static async Task<HttpResponseMessage> ReceiveAsync(
        SeededContext ctx,
        int variantId,
        int quantity,
        CancellationToken ct
    )
    {
        var client = await ctx.Identity.ClientForAsync(Warden, ct);
        return await client.POSTAsync<PostClothingReceipt, PostClothingReceiptRequest>(
            new() { ClothingVariantId = variantId, Quantity = quantity }
        );
    }
}
