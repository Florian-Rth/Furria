using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;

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
                        new() { Lines = [Line(blackM, 1)] }
                    ),
                    jonas.POSTAsync<PostClothingOrder, PostClothingOrderRequest>(
                        new() { Lines = [Line(blackM, 1)] }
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

    private static ClothingOrderLineDataDto Line(int variantId, int quantity) =>
        new() { ClothingVariantId = variantId, Quantity = quantity };

    private static async Task<(HttpResponseMessage, PostClothingOrderResponse)> OrderAsync(
        SeededContext ctx,
        string personAlias,
        CancellationToken ct,
        params ClothingOrderLineDataDto[] lines
    )
    {
        var client = await ctx.Identity.ClientForAsync(personAlias, ct);
        var (response, result) = await client.POSTAsync<
            PostClothingOrder,
            PostClothingOrderRequest,
            PostClothingOrderResponse
        >(new() { Lines = lines });
        return (response, result);
    }

    private Task<SeededContext> BuildAsync(
        Action<ClothingSeedBuilder> clothing,
        CancellationToken ct
    ) => _fixture.BuildAsync(builder => WardenAndMember(builder).Clothing(clothing), ct);
}
