using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;
using static Furria.Api.Tests.Clothing.ClothingStockSteps;
using static Furria.Api.Tests.Push.SubscribedDevices;

namespace Furria.Api.Tests.Clothing;

public sealed class PostClothingCountTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public PostClothingCountTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_BookTheDifferenceAsACorrectionAndServeTheOldestWaitingLine_When_TheWardenCountsMore()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var ctx = await _fixture.BuildAsync(builder => TwoWaitingForBlackM(builder, now), ct);
        var blackM = ctx.Clothing.Variants.IdOf(HoodieBlackM);

        var response = await CountAsync(ctx, blackM, 1, ct);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx
            .Expected.ClothingVariant(blackM)
            .ToHaveMovements((ClothingStockMovementKind.Correction, 1))
            .ClothingOrderLine(ctx.Clothing.Lines.IdOf(OlderLine))
            .ToBe(ClothingSupply.Stock, true, ClothingOrderLineState.Open, now)
            .ClothingOrderLine(ctx.Clothing.Lines.IdOf(NewerLine))
            .ToBe(ClothingSupply.Waiting, false, ClothingOrderLineState.Open, null)
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_BookANegativeCorrection_When_TheWardenCountsFewerThanOnHand()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder =>
                WardenAndMember(builder)
                    .Clothing(clothing =>
                        HoodieInBlackAndRed(clothing).AddClothingReceipt(HoodieBlackM, 5)
                    ),
            ct
        );
        var blackM = ctx.Clothing.Variants.IdOf(HoodieBlackM);

        var response = await CountAsync(ctx, blackM, 3, ct);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx
            .Expected.ClothingVariant(blackM)
            .ToHaveMovements(
                (ClothingStockMovementKind.Receipt, 5),
                (ClothingStockMovementKind.Correction, -2)
            )
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_TheCountFallsBelowTheReservedUnits()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder =>
                WardenAndMember(builder)
                    .Clothing(clothing =>
                        HoodieInBlackAndRed(clothing)
                            .AddClothingReceipt(HoodieBlackM, 3)
                            .AddClothingOrder(
                                "order",
                                Member,
                                _fixture.TimeProvider.GetUtcNow().AddDays(-1)
                            )
                            .AddClothingOrderLine("first", "order", HoodieBlackM)
                            .AddClothingOrderLine("second", "order", HoodieBlackM)
                    ),
            ct
        );
        var blackM = ctx.Clothing.Variants.IdOf(HoodieBlackM);

        var response = await CountAsync(ctx, blackM, 1, ct);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        await ctx
            .Expected.ClothingVariant(blackM)
            .ToStandAt(onHand: 3, reserved: 2)
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_TellOnlyTheServedMember_When_ACountServesTheOldestWaitingLine()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder => TwoWaitingForBlackM(builder, _fixture.TimeProvider.GetUtcNow()),
            ct
        );
        var servedPhone = await SubscribedDeviceAsync(
            ctx,
            SecondMember,
            "clothing-count-jonas",
            ct
        );
        var waitingPhone = await SubscribedDeviceAsync(ctx, Member, "clothing-count-mira", ct);

        await CountAsync(ctx, ctx.Clothing.Variants.IdOf(HoodieBlackM), 1, ct);

        await _fixture.PushesDrainedAsync(ct);
        var push = Assert.Single(PushesAt(_fixture, servedPhone));
        Assert.Equal($"/clothing/orders/{ctx.Clothing.Orders.IdOf(OlderOrder)}", UrlOf(push));
        Assert.Empty(PushesAt(_fixture, waitingPhone));
    }

    private static async Task<HttpResponseMessage> CountAsync(
        SeededContext ctx,
        int variantId,
        int counted,
        CancellationToken ct
    )
    {
        var client = await ctx.Identity.ClientForAsync(Warden, ct);
        return await client.POSTAsync<PostClothingCount, PostClothingCountRequest>(
            new() { ClothingVariantId = variantId, Counted = counted }
        );
    }
}
