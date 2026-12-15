using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;
using static Furria.Api.Tests.Clothing.DesignSteps;
using static Furria.Api.Tests.Push.SubscribedDevices;

namespace Furria.Api.Tests.Clothing;

public sealed class CancelClothingOrderLineTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public CancelClothingOrderLineTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_HandTheFreedUnitToTheOldestWaitingLine_When_TheWardenCancelsAReservedLine()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var ctx = await _fixture.BuildAsync(
            builder =>
                WithSecondMember(WardenAndMember(builder))
                    .Clothing(clothing =>
                        HoodieInBlackAndRed(clothing)
                            .AddClothingReceipt(HoodieBlackM, 1)
                            .AddClothingOrder("mira-order", Member, now.AddDays(-3))
                            .AddClothingOrderLine("mira-line", "mira-order", HoodieBlackM)
                            .AddClothingOrder("jonas-order", SecondMember, now.AddDays(-2))
                            .AddClothingOrderLine(
                                "jonas-line",
                                "jonas-order",
                                HoodieBlackM,
                                supply: ClothingSupply.Waiting
                            )
                            .AddClothingOrder("late-order", Member, now.AddDays(-1))
                            .AddClothingOrderLine(
                                "late-line",
                                "late-order",
                                HoodieBlackM,
                                supply: ClothingSupply.Waiting
                            )
                    ),
            ct
        );

        var jonasPhone = await SubscribedDeviceAsync(
            ctx,
            SecondMember,
            "clothing-cancel-jonas",
            ct
        );

        var response = await CancelAsync(ctx, ctx.Clothing.Lines.IdOf("mira-line"), ct);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await _fixture.PushesDrainedAsync(ct);
        Assert.Equal(
            [$"/clothing/orders/{ctx.Clothing.Orders.IdOf("jonas-order")}"],
            PushesAt(_fixture, jonasPhone).Select(UrlOf)
        );
        await ctx
            .Expected.ClothingOrderLine(ctx.Clothing.Lines.IdOf("mira-line"))
            .ToBeCancelledBy(ctx.Identity.People.IdOf(Warden), now)
            .ClothingOrderLine(ctx.Clothing.Lines.IdOf("jonas-line"))
            .ToBe(ClothingSupply.Stock, true, ClothingOrderLineState.Open, now)
            .ClothingOrderLine(ctx.Clothing.Lines.IdOf("late-line"))
            .ToBe(ClothingSupply.Waiting, false, ClothingOrderLineState.Open, null)
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_TheLineIsAlreadyCancelled()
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
                                "line",
                                "order",
                                HoodieBlackM,
                                supply: ClothingSupply.Waiting,
                                state: ClothingOrderLineState.Cancelled
                            )
                    ),
            ct
        );

        var response = await CancelAsync(ctx, ctx.Clothing.Lines.IdOf("line"), ct);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnConflictAndKeepTheLine_When_TheCashTakenWouldExceedTheRestOfTheOrder()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildPaidOrderAsync(paidCents: 35_01, ct);
        var xxlLine = ctx.Clothing.Lines.IdOf("xxl");

        var response = await CancelAsync(ctx, xxlLine, ct);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        await ctx
            .Expected.ClothingOrderLine(xxlLine)
            .ToBe(ClothingSupply.Waiting, false, ClothingOrderLineState.Open, null)
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_CancelTheLine_When_TheCashTakenStillFitsTheRestOfTheOrder()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildPaidOrderAsync(paidCents: 35_00, ct);

        var response = await CancelAsync(ctx, ctx.Clothing.Lines.IdOf("xxl"), ct);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
    }

    [Fact]
    public async Task Should_WaitForTheOrder_When_ACashTakeHoldsIt()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder =>
                WardenAndMember(builder)
                    .Clothing(clothing =>
                        HoodieInBlackAndRed(clothing)
                            .AddClothingReceipt(HoodieBlackM, 1)
                            .AddClothingOrder(
                                "order",
                                Member,
                                _fixture.TimeProvider.GetUtcNow().AddDays(-1)
                            )
                            .AddClothingOrderLine("line", "order", HoodieBlackM)
                    ),
            ct
        );
        var lineId = ctx.Clothing.Lines.IdOf("line");
        await ctx.Identity.ClientForAsync(Warden, ct);

        var response = await _fixture.WhileClothingOrderIsLockedAsync(
            ctx.Clothing.Orders.IdOf("order"),
            waitingSessions: 1,
            () => CancelAsync(ctx, lineId, ct),
            ct
        );

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
    }

    private Task<SeededContext> BuildPaidOrderAsync(int paidCents, CancellationToken ct) =>
        _fixture.BuildAsync(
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
                                "m",
                                "order",
                                HoodieBlackM,
                                supply: ClothingSupply.Waiting
                            )
                            .AddClothingOrderLine(
                                "xxl",
                                "order",
                                HoodieBlackXxl,
                                supply: ClothingSupply.Waiting
                            )
                            .AddClothingPayment("cash", "order", paidCents)
                    ),
            ct
        );

    [Fact]
    public async Task Should_WriteOffThePressedPiece_When_TheWardenCancelsAPrintedLine()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder =>
                PrintSteps
                    .WardenMemberAndShirt(builder)
                    .Clothing(clothing => clothing.AddClothingReceipt(PrintSteps.ShirtM, 1)),
            ct
        );
        var shirt = await PersonalisableShirtAsync(ctx, ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var orderId = await OrderDesignAsync(member, shirt.VariantId, NameOnTheBack(shirt));
        var lineId = Assert.Single(await MyLinesAsync(member, orderId)).ClothingOrderLineId;
        await PrintedAsync(warden, lineId);

        var response = await CancelAsync(ctx, lineId, ct);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx
            .Expected.ClothingVariant(shirt.VariantId)
            .ToHaveMovements(
                (ClothingStockMovementKind.Receipt, 1),
                (ClothingStockMovementKind.WriteOff, -1)
            )
            .ClothingVariant(shirt.VariantId)
            .ToStandAt(onHand: 0, reserved: 0)
            .AssertAsync(ct);
    }

    private static async Task<HttpResponseMessage> CancelAsync(
        SeededContext ctx,
        int lineId,
        CancellationToken ct
    )
    {
        var client = await ctx.Identity.ClientForAsync(Warden, ct);
        return await client.POSTAsync<CancelClothingOrderLine, CancelClothingOrderLineRequest>(
            new() { ClothingOrderLineId = lineId }
        );
    }
}
