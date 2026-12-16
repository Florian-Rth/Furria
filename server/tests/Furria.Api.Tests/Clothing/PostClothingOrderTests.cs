using System.Net;
using System.Text;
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

public sealed class PostClothingOrderTests : IClassFixture<ApiTestFixture>
{
    private const ClothingOrderLineState Open = ClothingOrderLineState.Open;

    private readonly ApiTestFixture _fixture;

    public PostClothingOrderTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_ReserveTheFreeUnitsAndLetTheRestWait_When_TheMemberOrdersMoreThanTheShelfHolds()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(
            clothing => HoodieInBlackAndRed(clothing).AddClothingReceipt(HoodieBlackM, 2),
            ct
        );
        var blackM = ctx.Clothing.Variants.IdOf(HoodieBlackM);

        var (response, result) = await OrderAsync(ctx, Member, ct, Line(blackM, 3));

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.True(result.ClothingOrderId > 0);
        await ctx
            .Expected.ClothingVariant(blackM)
            .ToHaveLines(
                (ClothingSupply.Stock, true, Open),
                (ClothingSupply.Stock, true, Open),
                (ClothingSupply.Waiting, false, Open)
            )
            .ClothingVariant(blackM)
            .ToStandAt(onHand: 2, reserved: 2)
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ServeExactlyOneOrderFromTheLastUnit_When_TwoMembersOrderAtOnce()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder =>
                WithSecondMember(WardenAndMember(builder))
                    .Clothing(clothing =>
                        HoodieInBlackAndRed(clothing).AddClothingReceipt(HoodieBlackM, 1)
                    ),
            ct
        );
        var blackM = ctx.Clothing.Variants.IdOf(HoodieBlackM);
        var mira = await ctx.Identity.ClientForAsync(Member, ct);
        var jonas = await ctx.Identity.ClientForAsync(SecondMember, ct);

        var responses = await _fixture.WhileClothingVariantIsLockedAsync(
            blackM,
            waitingSessions: 2,
            () =>
                Task.WhenAll(
                    mira.POSTAsync<PostClothingOrder, PostClothingOrderRequest>(
                        new() { RequestKey = Guid.NewGuid(), Lines = [Line(blackM, 1)] }
                    ),
                    jonas.POSTAsync<PostClothingOrder, PostClothingOrderRequest>(
                        new() { RequestKey = Guid.NewGuid(), Lines = [Line(blackM, 1)] }
                    )
                ),
            ct
        );

        Assert.All(responses, response => Assert.Equal(HttpStatusCode.OK, response.StatusCode));
        await ctx
            .Expected.ClothingVariant(blackM)
            .ToHaveLines((ClothingSupply.Stock, true, Open), (ClothingSupply.Waiting, false, Open))
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnNotFound_When_TheArticleIsOnlyForAnotherGroup()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(
            clothing =>
                clothing
                    .AddClothingArticle("vest", "Elferratsweste", groupAliases: [Council])
                    .AddClothingVariant("vest-m", "vest", "Rot", "M"),
            ct
        );

        var (response, _) = await OrderAsync(
            ctx,
            Member,
            ct,
            Line(ctx.Clothing.Variants.IdOf("vest-m"), 1)
        );

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_TheVariantIsSwitchedOff()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(
            clothing =>
                HoodieInBlackAndRed(clothing)
                    .AddClothingVariant("hoodie-red-s", Hoodie, "Rot", "S", isActive: false),
            ct
        );

        var (response, _) = await OrderAsync(
            ctx,
            Member,
            ct,
            Line(ctx.Clothing.Variants.IdOf("hoodie-red-s"), 1)
        );

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnNotFound_When_TheVariantDoesNotExist()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(clothing => HoodieInBlackAndRed(clothing), ct);
        var blackM = ctx.Clothing.Variants.IdOf(HoodieBlackM);

        var (response, _) = await OrderAsync(
            ctx,
            Member,
            ct,
            Line(blackM, 1),
            Line(int.MaxValue, 1)
        );

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        await ctx.Expected.ClothingVariant(blackM).ToHaveLines().AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_TheArticleIsArchived()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(
            clothing =>
                clothing
                    .AddClothingArticle(
                        "scarf",
                        "Vereinsschal",
                        archivedAt: _fixture.TimeProvider.GetUtcNow().AddDays(-1)
                    )
                    .AddClothingVariant("scarf-one", "scarf", "Rot", "Einheitsgröße"),
            ct
        );

        var (response, _) = await OrderAsync(
            ctx,
            Member,
            ct,
            Line(ctx.Clothing.Variants.IdOf("scarf-one"), 1)
        );

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnUnprocessableEntity_When_TheMemberOrdersALoanTwice()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(
            clothing =>
                clothing
                    .AddClothingArticle("uniform", "Gardeuniform", kind: ClothingArticleKind.Loan)
                    .AddClothingVariant("uniform-38", "uniform", "Rot", "38"),
            ct
        );

        var (response, _) = await OrderAsync(
            ctx,
            Member,
            ct,
            Line(ctx.Clothing.Variants.IdOf("uniform-38"), 2)
        );

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
    }

    [Fact]
    public async Task Should_PlaceTheOrderOnce_When_TheSameRequestArrivesTwice()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(
            clothing => HoodieInBlackAndRed(clothing).AddClothingReceipt(HoodieBlackM, 2),
            ct
        );
        var blackM = ctx.Clothing.Variants.IdOf(HoodieBlackM);
        var requestKey = Guid.NewGuid();

        var (_, first) = await OrderAsync(ctx, Member, requestKey, ct, Line(blackM, 1));
        var (response, repeated) = await OrderAsync(ctx, Member, requestKey, ct, Line(blackM, 1));

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(first.ClothingOrderId, repeated.ClothingOrderId);
        await ctx
            .Expected.ClothingVariant(blackM)
            .ToStandAt(onHand: 2, reserved: 1)
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_TellOnlyTheWarden_When_AnOrderIsServedFromTheShelf()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(
            clothing => HoodieInBlackAndRed(clothing).AddClothingReceipt(HoodieBlackM, 2),
            ct
        );
        var membersPhone = await SubscribedDeviceAsync(ctx, Member, "clothing-placed-mira", ct);
        var wardensPhone = await SubscribedDeviceAsync(ctx, Warden, "clothing-placed-greta", ct);

        var (_, placed) = await OrderAsync(
            ctx,
            Member,
            ct,
            Line(ctx.Clothing.Variants.IdOf(HoodieBlackM), 2)
        );

        await _fixture.PushesDrainedAsync(ct);
        Assert.Empty(PushesAt(_fixture, membersPhone));
        var desk = Assert.Single(PushesAt(_fixture, wardensPhone));
        Assert.Equal($"/manage/clothing/orders/{placed.ClothingOrderId}", UrlOf(desk));
    }

    [Fact]
    public async Task Should_NotTellTheMember_When_TheOrderWaitsForStock()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(clothing => HoodieInBlackAndRed(clothing), ct);
        var membersPhone = await SubscribedDeviceAsync(ctx, Member, "clothing-waiting-mira", ct);

        await OrderAsync(ctx, Member, ct, Line(ctx.Clothing.Variants.IdOf(HoodieBlackM), 1));

        await _fixture.PushesDrainedAsync(ct);
        Assert.Empty(PushesAt(_fixture, membersPhone));
    }

    [Fact]
    public async Task Should_PlaceOneOrder_When_TheSameRequestArrivesTwiceAtOnceWithOtherPieces()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(
            clothing =>
                HoodieInBlackAndRed(clothing)
                    .AddClothingReceipt(HoodieBlackM, 1)
                    .AddClothingReceipt(HoodieRedM, 1),
            ct
        );
        var blackM = ctx.Clothing.Variants.IdOf(HoodieBlackM);
        var redM = ctx.Clothing.Variants.IdOf(HoodieRedM);
        var mira = await ctx.Identity.ClientForAsync(Member, ct);
        var requestKey = Guid.NewGuid();

        var placed = await _fixture.WhileClothingVariantsAreLockedAsync(
            [blackM, redM],
            waitingSessions: 2,
            () =>
                Task.WhenAll(
                    mira.POSTAsync<
                        PostClothingOrder,
                        PostClothingOrderRequest,
                        PostClothingOrderResponse
                    >(new() { RequestKey = requestKey, Lines = [Line(blackM, 1)] }),
                    mira.POSTAsync<
                        PostClothingOrder,
                        PostClothingOrderRequest,
                        PostClothingOrderResponse
                    >(new() { RequestKey = requestKey, Lines = [Line(redM, 1)] })
                ),
            ct
        );

        Assert.All(placed, result => Assert.Equal(HttpStatusCode.OK, result.Response.StatusCode));
        Assert.Single(placed.Select(result => result.Result.ClothingOrderId).Distinct());
    }

    [Fact]
    public async Task Should_JoinTheOpenBatchInsteadOfTheShelf_When_TheArticleIsInTheBatch()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var ctx = await BuildAsync(
            clothing =>
                GuardUniform(HoodieInBlackAndRed(clothing))
                    .AddClothingReceipt(HoodieBlackM, 2)
                    .AddClothingReceipt(Uniform38, 1)
                    .AddClothingBatch("batch", "Winterbestellung", now.AddDays(1), [Hoodie]),
            ct
        );
        var blackM = ctx.Clothing.Variants.IdOf(HoodieBlackM);
        var uniform = ctx.Clothing.Variants.IdOf(Uniform38);

        var (response, _) = await OrderAsync(ctx, Member, ct, Line(blackM, 1), Line(uniform, 1));

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        await ctx
            .Expected.ClothingVariant(blackM)
            .ToHaveLines((ClothingSupply.Batch, false, Open))
            .ClothingVariant(blackM)
            .ToStandAt(onHand: 2, reserved: 0)
            .ClothingVariant(uniform)
            .ToHaveLines((ClothingSupply.Stock, true, Open))
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_TakeTheStockFlow_When_TheOrderComesExactlyAtTheDeadline()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var ctx = await BuildAsync(
            clothing =>
                HoodieInBlackAndRed(clothing)
                    .AddClothingReceipt(HoodieBlackM, 1)
                    .AddClothingBatch("batch", "Winterbestellung", now, [Hoodie]),
            ct
        );
        var blackM = ctx.Clothing.Variants.IdOf(HoodieBlackM);

        var (response, _) = await OrderAsync(ctx, Member, ct, Line(blackM, 2));

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        await ctx
            .Expected.ClothingVariant(blackM)
            .ToHaveLines((ClothingSupply.Stock, true, Open), (ClothingSupply.Waiting, false, Open))
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_KeepTheWholeOrderOnTheShelf_When_ItTakesTheStockBeforeABatchOpens()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(
            clothing => HoodieInBlackAndRed(clothing).AddClothingReceipt(HoodieBlackM, 2),
            ct
        );
        var blackM = ctx.Clothing.Variants.IdOf(HoodieBlackM);

        var (ordered, opened) = await _fixture.QueuedInTurnBehindClothingVariantAsync(
            blackM,
            () => OrderAsync(ctx, Member, ct, Line(blackM, 2)),
            () => OpenHoodieBatchAsync(ctx, ct),
            ct
        );

        Assert.Equal(
            (HttpStatusCode.OK, HttpStatusCode.OK),
            (ordered.Item1.StatusCode, opened.StatusCode)
        );
        await ctx
            .Expected.ClothingVariant(blackM)
            .ToHaveLines((ClothingSupply.Stock, true, Open), (ClothingSupply.Stock, true, Open))
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_PutTheWholeOrderIntoTheBatch_When_TheBatchOpensBeforeTheOrderIsPlaced()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(
            clothing => HoodieInBlackAndRed(clothing).AddClothingReceipt(HoodieBlackM, 2),
            ct
        );
        var blackM = ctx.Clothing.Variants.IdOf(HoodieBlackM);

        var (opened, ordered) = await _fixture.QueuedInTurnBehindClothingVariantAsync(
            blackM,
            () => OpenHoodieBatchAsync(ctx, ct),
            () => OrderAsync(ctx, Member, ct, Line(blackM, 2)),
            ct
        );

        Assert.Equal(
            (HttpStatusCode.OK, HttpStatusCode.OK),
            (opened.StatusCode, ordered.Item1.StatusCode)
        );
        await ctx
            .Expected.ClothingVariant(blackM)
            .ToHaveLines((ClothingSupply.Batch, false, Open), (ClothingSupply.Batch, false, Open))
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_FreezeThePrintPriceOnEveryPiece_When_AMemberOrdersAPersonalisedItem()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder => PrintSteps.WardenMemberAndShirt(builder),
            ct
        );
        var shirt = await PersonalisableShirtAsync(ctx, ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);

        var orderId = await OrderDesignAsync(
            member,
            shirt,
            Design(On(shirt.BackAreaId, TextLayer(shirt.WhiteFoilId))),
            quantity: 2
        );
        await RateAsync(warden, 2 * RateCentsPerCm);

        var lines = await MyLinesAsync(member, orderId);
        Assert.Equal(
            [(5 * RateCentsPerCm, "MIRA"), (5 * RateCentsPerCm, "MIRA")],
            lines.Select(line => (line.PrintPriceCents, line.Design!.Areas[0].Layers[0].Text))
        );
    }

    [Fact]
    public async Task Should_HoldTheUnitWithoutBeingReady_When_APersonalisedPieceIsServedFromTheShelf()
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
        var member = await ctx.Identity.ClientForAsync(Member, ct);

        var orderId = await OrderDesignAsync(
            member,
            shirt,
            Design(On(shirt.BreastAreaId, TextLayer(shirt.WhiteFoilId)))
        );

        var line = Assert.Single(await MyLinesAsync(member, orderId));
        Assert.False(line.IsReady);
        await ctx
            .Expected.ClothingOrderLine(line.ClothingOrderLineId)
            .ToBe(ClothingSupply.Stock, true, Open, null)
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_TakeTheSameVariantTwice_When_EachPieceCarriesItsOwnDesign()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder => PrintSteps.WardenMemberAndShirt(builder),
            ct
        );
        var shirt = await PersonalisableShirtAsync(ctx, ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);

        var (response, result) = await OrderAsync(
            ctx,
            Member,
            ct,
            new ClothingOrderLineDataDto
            {
                ClothingVariantId = shirt.VariantId,
                Quantity = 1,
                Design = await QuotedAsync(
                    member,
                    shirt,
                    Design(On(shirt.BackAreaId, TextLayer(shirt.WhiteFoilId, "MIRA")))
                ),
            },
            new ClothingOrderLineDataDto
            {
                ClothingVariantId = shirt.VariantId,
                Quantity = 1,
                Design = await QuotedAsync(
                    member,
                    shirt,
                    Design(On(shirt.BackAreaId, TextLayer(shirt.WhiteFoilId, "PAPA")))
                ),
            }
        );

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(
            ["MIRA", "PAPA"],
            (await MyLinesAsync(member, result.ClothingOrderId))
                .Select(line => line.Design!.Areas[0].Layers[0].Text)
                .Order()
        );
    }

    [Fact]
    public async Task Should_ReturnBadRequest_When_TheOrdersDesignsTogetherCarryTooMuchPathData()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder => PrintSteps.WardenMemberAndShirt(builder),
            ct
        );
        var shirt = await PersonalisableShirtAsync(ctx, ct);
        var bulkyOutline = string.Concat(
            Enumerable.Repeat(Outline20By42, 190_000 / Outline20By42.Length)
        );
        var lines = Enumerable
            .Range(0, 7)
            .Select(_ => new ClothingOrderLineDataDto
            {
                ClothingVariantId = shirt.VariantId,
                Quantity = 1,
                Design = Design(
                    On(shirt.BackAreaId, TextLayer(shirt.WhiteFoilId, pathData: bulkyOutline))
                ),
            })
            .ToArray();

        var (response, _) = await OrderAsync(ctx, Member, ct, lines);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnBadRequest_When_ADesignedLineLeavesOutTheQuotedPrintPrice()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder => PrintSteps.WardenMemberAndShirt(builder),
            ct
        );
        var shirt = await PersonalisableShirtAsync(ctx, ct);

        var (response, _) = await OrderAsync(ctx, Member, ct, DesignedLine(shirt, null));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_ADesignIsOrderedWhileNoPrintRateIsSet()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder => PrintSteps.WardenMemberAndShirt(builder),
            ct
        );
        var shirt = await PersonalisableShirtAsync(ctx, ct, rateCentsPerCm: 0);

        var (response, _) = await OrderAsync(ctx, Member, ct, DesignedLine(shirt, 0));

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        Assert.Equal(["conflict"], await ErrorKeysOfAsync(response, ct));
    }

    [Fact]
    public async Task Should_PlaceTheOrder_When_TheQuotedPrintPriceIsStillCurrent()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder => PrintSteps.WardenMemberAndShirt(builder),
            ct
        );
        var shirt = await PersonalisableShirtAsync(ctx, ct);

        var (response, _) = await OrderAsync(
            ctx,
            Member,
            ct,
            DesignedLine(shirt, 5 * RateCentsPerCm)
        );

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task Should_RefuseWithThePriceChangedKey_When_ThePrintRateChangedSinceTheQuote()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder => PrintSteps.WardenMemberAndShirt(builder),
            ct
        );
        var shirt = await PersonalisableShirtAsync(ctx, ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        await RateAsync(warden, 2 * RateCentsPerCm);

        var (response, _) = await OrderAsync(
            ctx,
            Member,
            ct,
            DesignedLine(shirt, 5 * RateCentsPerCm)
        );

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        Assert.Equal([PriceChangedKey], await ErrorKeysOfAsync(response, ct));
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var (_, mine) = await member.GETAsync<GetMyClothingOrders, GetMyClothingOrdersResponse>();
        Assert.Empty(mine.Orders);
    }

    [Fact]
    public async Task Should_RefuseWithTheDesignRefusedKey_When_TheDesignsFoilIsNotInStock()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder => PrintSteps.WardenMemberAndShirt(builder),
            ct
        );
        var shirt = await PersonalisableShirtAsync(ctx, ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var glitter = await PrintSteps.FoilAsync(warden, "Glitzer", isInStock: false);

        var (response, _) = await OrderAsync(
            ctx,
            Member,
            ct,
            new ClothingOrderLineDataDto
            {
                ClothingVariantId = shirt.VariantId,
                Quantity = 1,
                Design = Design(On(shirt.BackAreaId, TextLayer(glitter))) with
                {
                    ExpectedPrintPriceCents = 5 * RateCentsPerCm,
                },
            }
        );

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        Assert.Equal([DesignRefusedKey], await ErrorKeysOfAsync(response, ct));
    }

    [Fact]
    public async Task Should_ReturnBadRequest_When_ALineIsNull()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(clothing => HoodieInBlackAndRed(clothing), ct);
        var client = await ctx.Identity.ClientForAsync(Member, ct);

        var response = await client.PostAsync(
            "/api/clothing/orders",
            new StringContent(
                $$"""{"requestKey":"{{Guid.NewGuid()}}","lines":[null]}""",
                Encoding.UTF8,
                "application/json"
            ),
            ct
        );

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    private async Task<HttpResponseMessage> OpenHoodieBatchAsync(
        SeededContext ctx,
        CancellationToken ct
    )
    {
        var client = await ctx.Identity.ClientForAsync(Warden, ct);
        return await client.POSTAsync<PostClothingBatch, PostClothingBatchRequest>(
            new()
            {
                Title = "Winterbestellung",
                OrderDeadline = _fixture.TimeProvider.GetUtcNow().AddDays(3),
                ExpectedDeliveryText = null,
                ClothingArticleIds = [ctx.Clothing.Articles.IdOf(Hoodie)],
                StockQuantities = [],
            }
        );
    }

    private static ClothingOrderLineDataDto Line(int variantId, int quantity) =>
        new() { ClothingVariantId = variantId, Quantity = quantity };

    private static ClothingOrderLineDataDto DesignedLine(
        ShirtSetup shirt,
        int? expectedPrintPriceCents
    ) =>
        new()
        {
            ClothingVariantId = shirt.VariantId,
            Quantity = 1,
            Design = NameOnTheBack(shirt) with
            {
                ExpectedPrintPriceCents = expectedPrintPriceCents,
            },
        };

    private static Task<(HttpResponseMessage, PostClothingOrderResponse)> OrderAsync(
        SeededContext ctx,
        string personAlias,
        CancellationToken ct,
        params ClothingOrderLineDataDto[] lines
    ) => OrderAsync(ctx, personAlias, Guid.NewGuid(), ct, lines);

    private static async Task<(HttpResponseMessage, PostClothingOrderResponse)> OrderAsync(
        SeededContext ctx,
        string personAlias,
        Guid requestKey,
        CancellationToken ct,
        params ClothingOrderLineDataDto[] lines
    )
    {
        var client = await ctx.Identity.ClientForAsync(personAlias, ct);
        var (response, result) = await client.POSTAsync<
            PostClothingOrder,
            PostClothingOrderRequest,
            PostClothingOrderResponse
        >(new() { RequestKey = requestKey, Lines = lines });
        return (response, result);
    }

    private Task<SeededContext> BuildAsync(
        Action<ClothingSeedBuilder> clothing,
        CancellationToken ct
    ) => _fixture.BuildAsync(builder => WardenAndMember(builder).Clothing(clothing), ct);
}
