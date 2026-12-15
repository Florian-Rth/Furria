using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;
using static Furria.Api.Tests.Clothing.DesignSteps;

namespace Furria.Api.Tests.Clothing;

public sealed class CancelMyClothingOrderLineTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public CancelMyClothingOrderLineTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_CancelTheLine_When_TheMemberCancelsAWaitingLine()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ClothingSupply.Waiting, ct);
        var lineId = ctx.Clothing.Lines.IdOf("line");

        var response = await CancelAsync(ctx, Member, lineId, ct);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx
            .Expected.ClothingOrderLine(lineId)
            .ToBeCancelledBy(ctx.Identity.People.IdOf(Member), _fixture.TimeProvider.GetUtcNow())
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_TheLineIsReadyForPickUp()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ClothingSupply.Stock, ct);
        var lineId = ctx.Clothing.Lines.IdOf("line");

        var response = await CancelAsync(ctx, Member, lineId, ct);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        await ctx
            .Expected.ClothingVariant(ctx.Clothing.Variants.IdOf(HoodieBlackM))
            .ToStandAt(onHand: 1, reserved: 1)
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnConflictAndKeepTheLine_When_TheWardenAlreadyTookCashForIt()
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
                                supply: ClothingSupply.Waiting
                            )
                            .AddClothingPayment("cash", "order", 35_00)
                    ),
            ct
        );
        var lineId = ctx.Clothing.Lines.IdOf("line");

        var response = await CancelAsync(ctx, Member, lineId, ct);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        await ctx
            .Expected.ClothingOrderLine(lineId)
            .ToBe(ClothingSupply.Waiting, false, ClothingOrderLineState.Open, null)
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnNotFound_When_TheLineBelongsToSomeoneElse()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ClothingSupply.Waiting, ct);

        var response = await CancelAsync(ctx, Warden, ctx.Clothing.Lines.IdOf("line"), ct);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Should_CancelTheBatchLine_When_TheDeadlineIsStillAhead()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var ctx = await BuildInBatchAsync(now.AddSeconds(1), ct);
        var lineId = ctx.Clothing.Lines.IdOf("line");

        var response = await CancelAsync(ctx, Member, lineId, ct);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx
            .Expected.ClothingOrderLine(lineId)
            .ToBeCancelledBy(ctx.Identity.People.IdOf(Member), now)
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_TheBatchDeadlineIsReached()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var ctx = await BuildInBatchAsync(now, ct);
        var lineId = ctx.Clothing.Lines.IdOf("line");

        var response = await CancelAsync(ctx, Member, lineId, ct);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        await ctx
            .Expected.ClothingOrderLine(lineId)
            .ToBeInBatch(ClothingSupply.Batch, ctx.Clothing.Batches.IdOf("batch"))
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_TheWardenHasStartedThePlot()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder => PrintSteps.WardenMemberAndShirt(builder),
            ct
        );
        var shirt = await PersonalisableShirtAsync(ctx, ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var orderId = await OrderDesignAsync(member, shirt.VariantId, NameOnTheBack(shirt));
        var lineId = Assert.Single(await MyLinesAsync(member, orderId)).ClothingOrderLineId;
        await PlotStartedAsync(warden, lineId);

        var response = await CancelAsync(ctx, Member, lineId, ct);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
    }

    private Task<SeededContext> BuildInBatchAsync(
        DateTimeOffset orderDeadline,
        CancellationToken ct
    ) =>
        _fixture.BuildAsync(
            builder =>
                WardenAndMember(builder)
                    .Clothing(clothing =>
                        HoodieInBlackAndRed(clothing)
                            .AddClothingBatch("batch", "Winterbestellung", orderDeadline, [Hoodie])
                            .AddClothingOrder(
                                "order",
                                Member,
                                _fixture.TimeProvider.GetUtcNow().AddDays(-1)
                            )
                            .AddClothingOrderLine(
                                "line",
                                "order",
                                HoodieBlackM,
                                supply: ClothingSupply.Batch,
                                batchAlias: "batch"
                            )
                    ),
            ct
        );

    private static async Task<HttpResponseMessage> CancelAsync(
        SeededContext ctx,
        string personAlias,
        int lineId,
        CancellationToken ct
    )
    {
        var client = await ctx.Identity.ClientForAsync(personAlias, ct);
        return await client.POSTAsync<CancelMyClothingOrderLine, CancelMyClothingOrderLineRequest>(
            new() { ClothingOrderLineId = lineId }
        );
    }

    private Task<SeededContext> BuildAsync(ClothingSupply supply, CancellationToken ct) =>
        _fixture.BuildAsync(
            builder =>
                WardenAndMember(builder)
                    .Identity(identity => identity.AddMembership("greta-first", Warden))
                    .Clothing(clothing =>
                    {
                        HoodieInBlackAndRed(clothing)
                            .AddClothingOrder(
                                "order",
                                Member,
                                _fixture.TimeProvider.GetUtcNow().AddDays(-1)
                            )
                            .AddClothingOrderLine("line", "order", HoodieBlackM, supply: supply);
                        if (supply == ClothingSupply.Stock)
                            clothing.AddClothingReceipt(HoodieBlackM, 1);
                    }),
            ct
        );
}
