using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;
using static Furria.Api.Tests.Clothing.ClothingStockSteps;
using static Furria.Api.Tests.Clothing.DesignSteps;
using static Furria.Api.Tests.Push.SubscribedDevices;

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

    [Fact]
    public async Task Should_ReturnConflict_When_TheArticleIsArchived()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder =>
                WardenAndMember(builder)
                    .Clothing(clothing =>
                        clothing
                            .AddClothingArticle(
                                Hoodie,
                                "Alter Hoodie",
                                archivedAt: _fixture.TimeProvider.GetUtcNow().AddDays(-1)
                            )
                            .AddClothingVariant(HoodieBlackM, Hoodie, "Schwarz", "M")
                    ),
            ct
        );
        var blackM = ctx.Clothing.Variants.IdOf(HoodieBlackM);

        var response = await ReceiveAsync(ctx, blackM, 1, ct);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        await ctx
            .Expected.ClothingVariant(blackM)
            .ToStandAt(onHand: 0, reserved: 0)
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_TellOnlyTheServedMember_When_AReceiptServesTheOldestWaitingLine()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder => TwoWaitingForBlackM(builder, _fixture.TimeProvider.GetUtcNow()),
            ct
        );
        var servedPhone = await SubscribedDeviceAsync(
            ctx,
            SecondMember,
            "clothing-receipt-jonas",
            ct
        );
        var waitingPhone = await SubscribedDeviceAsync(ctx, Member, "clothing-receipt-mira", ct);

        await ReceiveAsync(ctx, ctx.Clothing.Variants.IdOf(HoodieBlackM), 1, ct);

        await _fixture.PushesDrainedAsync(ct);
        var push = Assert.Single(PushesAt(_fixture, servedPhone));
        Assert.Equal($"/clothing/orders/{ctx.Clothing.Orders.IdOf(OlderOrder)}", UrlOf(push));
        Assert.Empty(PushesAt(_fixture, waitingPhone));
    }

    [Fact]
    public async Task Should_NameOnlyTheNewlyReadyPiece_When_AReceiptServesTheRestOfAPartlyReadyOrder()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder =>
                WardenAndMember(builder)
                    .Clothing(clothing =>
                        GuardUniform(HoodieInBlackAndRed(clothing))
                            .AddClothingReceipt(Uniform38, 1)
                            .AddClothingOrder(
                                "order",
                                Member,
                                _fixture.TimeProvider.GetUtcNow().AddDays(-1)
                            )
                            .AddClothingOrderLine("uniform-line", "order", Uniform38)
                            .AddClothingOrderLine(
                                "hoodie-line",
                                "order",
                                HoodieBlackM,
                                supply: ClothingSupply.Waiting
                            )
                    ),
            ct
        );
        var membersPhone = await SubscribedDeviceAsync(ctx, Member, "clothing-rest-mira", ct);

        await ReceiveAsync(ctx, ctx.Clothing.Variants.IdOf(HoodieBlackM), 1, ct);

        await _fixture.PushesDrainedAsync(ct);
        var push = Assert.Single(PushesAt(_fixture, membersPhone));
        Assert.Equal("Vereinshoodie", push.GetProperty("body").GetString());
    }

    [Fact]
    public async Task Should_ServeAWaitingPersonalisedPieceWithoutMakingItReady_When_AReceiptArrives()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder => PrintSteps.WardenMemberAndShirt(builder),
            ct
        );
        var shirt = await PersonalisableShirtAsync(ctx, ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var membersPhone = await SubscribedDeviceAsync(ctx, Member, "clothing-receipt-print", ct);
        var orderId = await OrderDesignAsync(member, shirt.VariantId, NameOnTheBack(shirt));
        var lineId = Assert.Single(await MyLinesAsync(member, orderId)).ClothingOrderLineId;

        var response = await ReceiveAsync(ctx, shirt.VariantId, 1, ct);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx
            .Expected.ClothingOrderLine(lineId)
            .ToBe(ClothingSupply.Stock, true, ClothingOrderLineState.Open, null)
            .AssertAsync(ct);
        await _fixture.PushesDrainedAsync(ct);
        Assert.Empty(PushesAt(_fixture, membersPhone));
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
