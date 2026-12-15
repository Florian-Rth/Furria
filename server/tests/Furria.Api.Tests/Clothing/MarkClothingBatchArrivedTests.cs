using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingBatchSteps;
using static Furria.Api.Tests.Clothing.ClothingCast;
using static Furria.Api.Tests.Clothing.ClothingStockSteps;
using static Furria.Api.Tests.Clothing.DesignSteps;
using static Furria.Api.Tests.Push.SubscribedDevices;

namespace Furria.Api.Tests.Clothing;

public sealed class MarkClothingBatchArrivedTests : IClassFixture<ApiTestFixture>
{
    private const ClothingOrderLineState Open = ClothingOrderLineState.Open;

    private readonly ApiTestFixture _fixture;

    public MarkClothingBatchArrivedTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_ServeTheOldestLineAndLetTheRestWait_When_FewerArriveThanWereOrdered()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var ctx = await OrderedBatchAsync(now, ct);
        var batchId = ctx.Clothing.Batches.IdOf(Batch);
        var blackM = ctx.Clothing.Variants.IdOf(HoodieBlackM);

        var response = await ArriveAsync(ctx, batchId, ct, (blackM, 1));

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx
            .Expected.ClothingBatch(batchId)
            .ToBe(ClothingBatchState.Arrived)
            .ClothingVariant(blackM)
            .ToHaveMovements((ClothingStockMovementKind.Receipt, 1))
            .ClothingOrderLine(ctx.Clothing.Lines.IdOf(OlderLine))
            .ToBe(ClothingSupply.Stock, true, Open, now)
            .ClothingOrderLine(ctx.Clothing.Lines.IdOf(NewerLine))
            .ToBe(ClothingSupply.Waiting, false, Open, null)
            .ClothingOrderLine(ctx.Clothing.Lines.IdOf(NewerLine))
            .ToBeInBatch(ClothingSupply.Waiting, null)
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ServeTheBatchThenOtherWaitingLinesThenTheShelf_When_MoreArrive()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var ctx = await _fixture.BuildAsync(
            builder =>
                HoodieBatchWithTwoLines(builder, now, now.AddDays(-1), ClothingBatchState.Ordered)
                    .Clothing(clothing =>
                        clothing
                            .AddClothingOrder("late", Member, now.AddHours(-1))
                            .AddClothingOrderLine(
                                "late-line",
                                "late",
                                HoodieBlackM,
                                supply: ClothingSupply.Waiting
                            )
                    ),
            ct
        );
        var blackM = ctx.Clothing.Variants.IdOf(HoodieBlackM);

        var response = await ArriveAsync(ctx, ctx.Clothing.Batches.IdOf(Batch), ct, (blackM, 5));

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx
            .Expected.ClothingVariant(blackM)
            .ToStandAt(onHand: 5, reserved: 3)
            .ClothingOrderLine(ctx.Clothing.Lines.IdOf(NewerLine))
            .ToBe(ClothingSupply.Stock, true, Open, now)
            .ClothingOrderLine(ctx.Clothing.Lines.IdOf("late-line"))
            .ToBe(ClothingSupply.Stock, true, Open, now)
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ServeTheShortLinesFromTheShelf_When_NoneArriveForTheirVariant()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var ctx = await _fixture.BuildAsync(
            builder =>
                HoodieBatchWithTwoLines(builder, now, now.AddDays(-1), ClothingBatchState.Ordered)
                    .Clothing(clothing => clothing.AddClothingReceipt(HoodieBlackM, 1)),
            ct
        );
        var blackM = ctx.Clothing.Variants.IdOf(HoodieBlackM);

        var response = await ArriveAsync(ctx, ctx.Clothing.Batches.IdOf(Batch), ct, (blackM, 0));

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx
            .Expected.ClothingVariant(blackM)
            .ToHaveMovements((ClothingStockMovementKind.Receipt, 1))
            .ClothingOrderLine(ctx.Clothing.Lines.IdOf(OlderLine))
            .ToBe(ClothingSupply.Stock, true, Open, now)
            .ClothingOrderLine(ctx.Clothing.Lines.IdOf(NewerLine))
            .ToBe(ClothingSupply.Waiting, false, Open, null)
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_TellTheServedMember_When_HerBatchLineArrives()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var ctx = await OrderedBatchAsync(now, ct);
        var servedPhone = await SubscribedDeviceAsync(ctx, SecondMember, "batch-jonas", ct);
        var waitingPhone = await SubscribedDeviceAsync(ctx, Member, "batch-mira", ct);

        await ArriveAsync(
            ctx,
            ctx.Clothing.Batches.IdOf(Batch),
            ct,
            (ctx.Clothing.Variants.IdOf(HoodieBlackM), 1)
        );

        await _fixture.PushesDrainedAsync(ct);
        var push = Assert.Single(PushesAt(_fixture, servedPhone));
        Assert.Equal($"/clothing/orders/{ctx.Clothing.Orders.IdOf(OlderOrder)}", UrlOf(push));
        Assert.Empty(PushesAt(_fixture, waitingPhone));
    }

    [Fact]
    public async Task Should_ReturnConflict_When_TheBatchIsNotOrderedYet()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var ctx = await _fixture.BuildAsync(
            builder => HoodieBatchWithTwoLines(builder, now, now.AddHours(-1)),
            ct
        );
        var blackM = ctx.Clothing.Variants.IdOf(HoodieBlackM);

        var response = await ArriveAsync(ctx, ctx.Clothing.Batches.IdOf(Batch), ct, (blackM, 2));

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        await ctx.Expected.ClothingVariant(blackM).ToHaveMovements().AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnUnprocessable_When_AVariantIsOutsideTheBatch()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var ctx = await _fixture.BuildAsync(
            builder =>
                HoodieBatchWithTwoLines(builder, now, now.AddDays(-1), ClothingBatchState.Ordered)
                    .Clothing(clothing => GuardUniform(clothing)),
            ct
        );

        var response = await ArriveAsync(
            ctx,
            ctx.Clothing.Batches.IdOf(Batch),
            ct,
            (ctx.Clothing.Variants.IdOf(Uniform38), 1)
        );

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
    }

    [Fact]
    public async Task Should_ServeThePersonalisedPieceWithoutMakingItReady_When_ItsBatchArrives()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var ctx = await _fixture.BuildAsync(
            builder =>
                PrintSteps
                    .WardenMemberAndShirt(builder)
                    .Clothing(clothing =>
                        clothing.AddClothingBatch(
                            Batch,
                            BatchTitle,
                            now.AddDays(3),
                            [PrintSteps.Shirt]
                        )
                    ),
            ct
        );
        var shirt = await PersonalisableShirtAsync(ctx, ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var membersPhone = await SubscribedDeviceAsync(
            ctx,
            Member,
            "clothing-batch-print-mira",
            ct
        );
        var batchId = ctx.Clothing.Batches.IdOf(Batch);
        var orderId = await OrderDesignAsync(member, shirt.VariantId, NameOnTheBack(shirt));
        var lineId = Assert.Single(await MyLinesAsync(member, orderId)).ClothingOrderLineId;
        await warden.POSTAsync<MarkClothingBatchOrdered, MarkClothingBatchOrderedRequest>(
            new() { ClothingBatchId = batchId }
        );

        var response = await ArriveAsync(ctx, batchId, ct, (shirt.VariantId, 1));

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx
            .Expected.ClothingOrderLine(lineId)
            .ToBe(ClothingSupply.Stock, true, Open, null)
            .AssertAsync(ct);
        await _fixture.PushesDrainedAsync(ct);
        Assert.Empty(PushesAt(_fixture, membersPhone));
    }

    private Task<SeededContext> OrderedBatchAsync(DateTimeOffset now, CancellationToken ct) =>
        _fixture.BuildAsync(
            builder =>
                HoodieBatchWithTwoLines(builder, now, now.AddDays(-1), ClothingBatchState.Ordered),
            ct
        );

    private static async Task<HttpResponseMessage> ArriveAsync(
        SeededContext ctx,
        int batchId,
        CancellationToken ct,
        params (int VariantId, int Quantity)[] received
    )
    {
        var client = await ctx.Identity.ClientForAsync(Warden, ct);
        return await client.POSTAsync<MarkClothingBatchArrived, MarkClothingBatchArrivedRequest>(
            new()
            {
                ClothingBatchId = batchId,
                Received =
                [
                    .. received.Select(entry => new ClothingBatchQuantityDto
                    {
                        ClothingVariantId = entry.VariantId,
                        Quantity = entry.Quantity,
                    }),
                ],
            }
        );
    }
}
