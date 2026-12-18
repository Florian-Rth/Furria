using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;

namespace Furria.Api.Tests.Clothing;

public sealed class PostClothingHandOutTests : IClassFixture<ApiTestFixture>
{
    private const string Stranger = "sven";
    private const string RetiredVariant = "hoodie-red-s";

    private readonly ApiTestFixture _fixture;

    public PostClothingHandOutTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_RecordAnOrderHandedOutAtOnceWithTheCash_When_TheWardenHandsOutOnTheSpot()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);
        var blackM = ctx.Clothing.Variants.IdOf(HoodieBlackM);

        var (response, result) = await HandOutAsync(ctx, 70_00, ct, blackM, blackM);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var order = await ManagedOrderAsync(ctx, result.ClothingOrderId, ct);
        Assert.Equal(
            (
                (int?)ctx.Identity.People.IdOf(Member),
                (int?)ctx.Identity.People.IdOf(Warden),
                ClothingOrderStatus.PickedUp,
                70_00,
                0
            ),
            (
                order.Person?.PersonId,
                order.PlacedBy?.PersonId,
                order.Status,
                order.PaidCents,
                order.OwedCents
            )
        );
        await ctx
            .Expected.ClothingVariant(blackM)
            .ToHaveMovements(
                (ClothingStockMovementKind.Receipt, 3),
                (ClothingStockMovementKind.HandOut, -1),
                (ClothingStockMovementKind.HandOut, -1)
            )
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_HandOutOnce_When_TheSameRequestArrivesTwice()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);
        var blackM = ctx.Clothing.Variants.IdOf(HoodieBlackM);
        var requestKey = Guid.NewGuid();

        var (_, first) = await HandOutAsync(ctx, requestKey, 35_00, ct, blackM);
        var (response, repeated) = await HandOutAsync(ctx, requestKey, 35_00, ct, blackM);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(first.ClothingOrderId, repeated.ClothingOrderId);
        Assert.Equal(35_00, (await ManagedOrderAsync(ctx, first.ClothingOrderId, ct)).PaidCents);
        await ctx
            .Expected.ClothingVariant(blackM)
            .ToHaveMovements(
                (ClothingStockMovementKind.Receipt, 3),
                (ClothingStockMovementKind.HandOut, -1)
            )
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_OpenALoan_When_TheWardenHandsOutALeihgabe()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);

        var (response, _) = await HandOutAsync(
            ctx,
            null,
            ct,
            ctx.Clothing.Variants.IdOf(Uniform38)
        );

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var (_, mine) = await member.GETAsync<GetMyClothingOrders, GetMyClothingOrdersResponse>();
        var loan = Assert.Single(mine.MyLoans);
        Assert.Equal(
            (ctx.Clothing.Variants.IdOf(Uniform38), _fixture.Today),
            (loan.ClothingVariantId, loan.SinceOn)
        );
    }

    [Fact]
    public async Task Should_ReturnConflictAndHandOutNothing_When_TheShelfHoldsTooFewFreePieces()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);
        var blackM = ctx.Clothing.Variants.IdOf(HoodieBlackM);

        var (response, _) = await HandOutAsync(ctx, null, ct, blackM, blackM, blackM, blackM);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        await ctx
            .Expected.ClothingVariant(blackM)
            .ToHaveMovements((ClothingStockMovementKind.Receipt, 3))
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_HandOutTheFreePiece_When_ItsVariantIsSwitchedOff()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder =>
                WardenAndMember(builder)
                    .Clothing(clothing =>
                        clothing
                            .AddClothingArticle(Hoodie, "Vereinshoodie")
                            .AddClothingVariant(RetiredVariant, Hoodie, "Rot", "S", isActive: false)
                            .AddClothingReceipt(RetiredVariant, 1)
                    ),
            ct
        );
        var redS = ctx.Clothing.Variants.IdOf(RetiredVariant);

        var (response, _) = await HandOutAsync(ctx, null, ct, redS);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        await ctx.Expected.ClothingVariant(redS).ToStandAt(onHand: 0, reserved: 0).AssertAsync(ct);
    }

    [Fact]
    public async Task Should_HandOutTheFreePiece_When_ItsArticleIsArchived()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder =>
                WardenAndMember(builder)
                    .Clothing(clothing =>
                        clothing
                            .AddClothingArticle(
                                Hoodie,
                                "Vereinshoodie",
                                archivedAt: _fixture.TimeProvider.GetUtcNow().AddDays(-1)
                            )
                            .AddClothingVariant(HoodieBlackM, Hoodie, "Schwarz", "M")
                            .AddClothingReceipt(HoodieBlackM, 1)
                    ),
            ct
        );
        var blackM = ctx.Clothing.Variants.IdOf(HoodieBlackM);

        var (response, _) = await HandOutAsync(ctx, null, ct, blackM);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        await ctx
            .Expected.ClothingVariant(blackM)
            .ToStandAt(onHand: 0, reserved: 0)
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnNotFound_When_TheVariantDoesNotExist()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);

        var (response, _) = await HandOutAsync(ctx, null, ct, int.MaxValue);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_TheCashExceedsThePieces()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);

        var (response, _) = await HandOutAsync(
            ctx,
            35_01,
            ct,
            ctx.Clothing.Variants.IdOf(HoodieBlackM)
        );

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnNotFound_When_ThePersonDoesNotExist()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);

        var (response, _) = await HandOutToAsync(
            ctx,
            int.MaxValue,
            ct,
            ctx.Clothing.Variants.IdOf(HoodieBlackM)
        );

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnConflictAndHandOutNothing_When_ThePersonIsArchived()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(
            identity => identity.AddArchive(Member, _fixture.Today.AddDays(-1)),
            ct
        );
        var blackM = ctx.Clothing.Variants.IdOf(HoodieBlackM);

        var (response, _) = await HandOutAsync(ctx, null, ct, blackM);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        await ctx
            .Expected.ClothingVariant(blackM)
            .ToHaveMovements((ClothingStockMovementKind.Receipt, 3))
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnConflictAndHandOutNothing_When_ThePersonIsNotAffiliated()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(identity => identity.AddPerson(Stranger, "Sven", "Stern"), ct);
        var blackM = ctx.Clothing.Variants.IdOf(HoodieBlackM);

        var (response, _) = await HandOutToAsync(
            ctx,
            ctx.Identity.People.IdOf(Stranger),
            ct,
            blackM
        );

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        await ctx
            .Expected.ClothingVariant(blackM)
            .ToHaveMovements((ClothingStockMovementKind.Receipt, 3))
            .AssertAsync(ct);
    }

    private static Task<(HttpResponseMessage, PostClothingHandOutResponse)> HandOutAsync(
        SeededContext ctx,
        int? paidCents,
        CancellationToken ct,
        params int[] variantIds
    ) => HandOutAsync(ctx, Guid.NewGuid(), paidCents, ct, variantIds);

    private static Task<(HttpResponseMessage, PostClothingHandOutResponse)> HandOutAsync(
        SeededContext ctx,
        Guid requestKey,
        int? paidCents,
        CancellationToken ct,
        params int[] variantIds
    ) =>
        HandOutAsync(
            ctx,
            new HandOut(ctx.Identity.People.IdOf(Member), requestKey, paidCents),
            ct,
            variantIds
        );

    private static Task<(HttpResponseMessage, PostClothingHandOutResponse)> HandOutToAsync(
        SeededContext ctx,
        int personId,
        CancellationToken ct,
        params int[] variantIds
    ) => HandOutAsync(ctx, new HandOut(personId, Guid.NewGuid(), null), ct, variantIds);

    private static async Task<(HttpResponseMessage, PostClothingHandOutResponse)> HandOutAsync(
        SeededContext ctx,
        HandOut handOut,
        CancellationToken ct,
        int[] variantIds
    )
    {
        var client = await ctx.Identity.ClientForAsync(Warden, ct);
        var (response, result) = await client.POSTAsync<
            PostClothingHandOut,
            PostClothingHandOutRequest,
            PostClothingHandOutResponse
        >(
            new()
            {
                PersonId = handOut.PersonId,
                RequestKey = handOut.RequestKey,
                Lines =
                [
                    .. variantIds.Select(id => new ClothingHandOutLineDataDto
                    {
                        ClothingVariantId = id,
                    }),
                ],
                PaidCents = handOut.PaidCents,
            }
        );
        return (response, result);
    }

    private static async Task<ManagedClothingOrderDto> ManagedOrderAsync(
        SeededContext ctx,
        int orderId,
        CancellationToken ct
    )
    {
        var client = await ctx.Identity.ClientForAsync(Warden, ct);
        var (_, result) = await client.GETAsync<
            GetManagedClothingOrderById,
            GetManagedClothingOrderByIdRequest,
            GetManagedClothingOrderByIdResponse
        >(new() { ClothingOrderId = orderId });
        return result.Order;
    }

    private Task<SeededContext> BuildAsync(CancellationToken ct) => BuildAsync(_ => { }, ct);

    private Task<SeededContext> BuildAsync(
        Action<IdentitySeedBuilder> identity,
        CancellationToken ct
    ) =>
        _fixture.BuildAsync(
            builder =>
                WardenAndMember(builder)
                    .Identity(identity)
                    .Clothing(clothing =>
                        GuardUniform(HoodieInBlackAndRed(clothing))
                            .AddClothingReceipt(HoodieBlackM, 3)
                            .AddClothingReceipt(Uniform38, 1)
                    ),
            ct
        );

    private sealed record HandOut(int PersonId, Guid RequestKey, int? PaidCents);
}
