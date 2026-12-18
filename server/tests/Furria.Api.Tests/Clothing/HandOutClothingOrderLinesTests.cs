using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;

namespace Furria.Api.Tests.Clothing;

public sealed class HandOutClothingOrderLinesTests : IClassFixture<ApiTestFixture>
{
    private const string Order = "order";
    private const string HoodieLine = "hoodie-line";
    private const string UniformLine = "uniform-line";
    private const string WaitingLine = "waiting-line";

    private readonly ApiTestFixture _fixture;

    public HandOutClothingOrderLinesTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_TakeThePiecesOffTheShelf_When_TheWardenHandsOutReadyLines()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var ctx = await BuildAsync(ct);
        var blackM = ctx.Clothing.Variants.IdOf(HoodieBlackM);

        var response = await HandOutAsync(ctx, ct, HoodieLine);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx
            .Expected.ClothingOrderLine(ctx.Clothing.Lines.IdOf(HoodieLine))
            .ToBeHandedOutBy(ctx.Identity.People.IdOf(Warden), now)
            .ClothingVariant(blackM)
            .ToHaveMovements(
                (ClothingStockMovementKind.Receipt, 2),
                (ClothingStockMovementKind.HandOut, -1)
            )
            .ClothingVariant(blackM)
            .ToStandAt(onHand: 1, reserved: 0)
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_OpenALoanForTheMember_When_TheWardenHandsOutALeihgabe()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);

        var response = await HandOutAsync(ctx, ct, UniformLine);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var (_, loans) = await warden.GETAsync<
            GetClothingLoans,
            GetClothingLoansRequest,
            GetClothingLoansResponse
        >(new());
        var loan = Assert.Single(loans.Loans);
        Assert.Equal(
            (
                (int?)ctx.Identity.People.IdOf(Member),
                ctx.Clothing.Variants.IdOf(Uniform38),
                _fixture.Today,
                (int?)ctx.Clothing.Lines.IdOf(UniformLine)
            ),
            (loan.Holder?.PersonId, loan.ClothingVariantId, loan.SinceOn, loan.ClothingOrderLineId)
        );
    }

    [Fact]
    public async Task Should_ReturnConflictAndHandOutNothing_When_OneLineIsNotReady()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);

        var response = await HandOutAsync(ctx, ct, HoodieLine, WaitingLine);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        await ctx
            .Expected.ClothingVariant(ctx.Clothing.Variants.IdOf(HoodieBlackM))
            .ToStandAt(onHand: 2, reserved: 1)
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnNotFound_When_ALineBelongsToAnotherOrder()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);
        var client = await ctx.Identity.ClientForAsync(Warden, ct);

        var response = await client.POSTAsync<
            HandOutClothingOrderLines,
            HandOutClothingOrderLinesRequest
        >(
            new()
            {
                ClothingOrderId = ctx.Clothing.Orders.IdOf("other"),
                ClothingOrderLineIds = [ctx.Clothing.Lines.IdOf(HoodieLine)],
            }
        );

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Should_HandOutTheLineOnce_When_TwoHandOutsArriveAtOnce()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);
        var blackM = ctx.Clothing.Variants.IdOf(HoodieBlackM);
        await ctx.Identity.ClientForAsync(Warden, ct);

        var responses = await _fixture.WhileClothingVariantIsLockedAsync(
            blackM,
            waitingSessions: 2,
            () =>
                Task.WhenAll(HandOutAsync(ctx, ct, HoodieLine), HandOutAsync(ctx, ct, HoodieLine)),
            ct
        );

        Assert.Equal(
            [HttpStatusCode.NoContent, HttpStatusCode.Conflict],
            responses.Select(response => response.StatusCode).Order()
        );
        await ctx
            .Expected.ClothingVariant(blackM)
            .ToHaveMovements(
                (ClothingStockMovementKind.Receipt, 2),
                (ClothingStockMovementKind.HandOut, -1)
            )
            .AssertAsync(ct);
    }

    private static async Task<HttpResponseMessage> HandOutAsync(
        SeededContext ctx,
        CancellationToken ct,
        params string[] lineAliases
    )
    {
        var client = await ctx.Identity.ClientForAsync(Warden, ct);
        return await client.POSTAsync<HandOutClothingOrderLines, HandOutClothingOrderLinesRequest>(
            new()
            {
                ClothingOrderId = ctx.Clothing.Orders.IdOf(Order),
                ClothingOrderLineIds = [.. lineAliases.Select(ctx.Clothing.Lines.IdOf)],
            }
        );
    }

    private Task<SeededContext> BuildAsync(CancellationToken ct)
    {
        var now = _fixture.TimeProvider.GetUtcNow();
        return _fixture.BuildAsync(
            builder =>
                WardenAndMember(builder)
                    .Clothing(clothing =>
                        GuardUniform(HoodieInBlackAndRed(clothing))
                            .AddClothingReceipt(HoodieBlackM, 2)
                            .AddClothingReceipt(Uniform38, 1)
                            .AddClothingOrder(Order, Member, now.AddDays(-1))
                            .AddClothingOrderLine(HoodieLine, Order, HoodieBlackM)
                            .AddClothingOrderLine(UniformLine, Order, Uniform38)
                            .AddClothingOrderLine(
                                WaitingLine,
                                Order,
                                HoodieRedM,
                                supply: ClothingSupply.Waiting
                            )
                            .AddClothingOrder("other", Member, now)
                    ),
            ct
        );
    }
}
