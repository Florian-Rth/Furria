using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;

namespace Furria.Api.Tests.Clothing;

public sealed class GetClothingArticleByIdTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public GetClothingArticleByIdTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_OfferTheActiveVariantsWithTheirPrices_When_AMemberOpensAnArticle()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(
            clothing =>
                HoodieInBlackAndRed(clothing)
                    .AddClothingVariant("hoodie-red-s", Hoodie, "Rot", "S", isActive: false),
            ct
        );

        var (response, result) = await ReadAsync(ctx, ctx.Clothing.Articles.IdOf(Hoodie), ct);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("Vereinshoodie", result.Name);
        Assert.Equal(
            [("Schwarz", "M", 35_00), ("Schwarz", "XXL", 38_00), ("Rot", "M", 35_00)],
            result.Variants.Select(variant =>
                (variant.ColourName, variant.Size, variant.PriceCents)
            )
        );
    }

    [Fact]
    public async Task Should_SayWhichVariantsAreInStock_When_OnlySomeHaveAFreeUnit()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(
            clothing =>
                HoodieInBlackAndRed(clothing)
                    .AddClothingReceipt(HoodieBlackM, 1)
                    .AddClothingReceipt(HoodieRedM, 1)
                    .AddClothingOrder(
                        "order",
                        Warden,
                        _fixture.TimeProvider.GetUtcNow().AddDays(-1)
                    )
                    .AddClothingOrderLine("red", "order", HoodieRedM),
            ct
        );

        var (_, result) = await ReadAsync(ctx, ctx.Clothing.Articles.IdOf(Hoodie), ct);

        Assert.Equal(
            [
                ClothingAvailability.InStock,
                ClothingAvailability.NotInStock,
                ClothingAvailability.NotInStock,
            ],
            result.Variants.Select(variant => variant.Availability)
        );
    }

    [Fact]
    public async Task Should_NameTheMembersGroup_When_TheArticleIsForHerGroup()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(
            clothing =>
                clothing
                    .AddClothingArticle("jacket", "Gardejacke", groupAliases: [Guard, Council])
                    .AddClothingVariant("jacket-m", "jacket", "Rot", "M"),
            ct
        );

        var (response, result) = await ReadAsync(ctx, ctx.Clothing.Articles.IdOf("jacket"), ct);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(["Garde"], result.ForGroups.Select(group => group.Name));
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

        var (response, _) = await ReadAsync(ctx, ctx.Clothing.Articles.IdOf("vest"), ct);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnNotFound_When_TheArticleIsArchived()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(
            clothing =>
                clothing
                    .AddClothingArticle(
                        Hoodie,
                        "Vereinshoodie",
                        archivedAt: _fixture.TimeProvider.GetUtcNow().AddDays(-1)
                    )
                    .AddClothingVariant("hoodie-m", Hoodie, "Rot", "M"),
            ct
        );

        var (response, _) = await ReadAsync(ctx, ctx.Clothing.Articles.IdOf(Hoodie), ct);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Theory]
    [InlineData(null, true)]
    [InlineData(30, false)]
    public async Task Should_SayTheMemberHoldsOne_When_SheHasAnOpenLoanOfTheArticle(
        int? endedAfterDays,
        bool holdsOpenLoan
    )
    {
        var ct = TestContext.Current.CancellationToken;
        var since = new DateOnly(2025, 11, 11);
        var ctx = await BuildAsync(
            clothing =>
                GuardUniform(clothing)
                    .AddClothingLoan(
                        "loan",
                        Member,
                        Uniform38,
                        since,
                        endedAfterDays is { } days ? since.AddDays(days) : null
                    ),
            ct
        );

        var (_, result) = await ReadAsync(ctx, ctx.Clothing.Articles.IdOf(Uniform), ct);

        Assert.Equal(holdsOpenLoan, result.HoldsOpenLoan);
    }

    [Fact]
    public async Task Should_OfferEveryVariantThroughTheBatch_When_TheArticleIsInTheOpenBatch()
    {
        var ct = TestContext.Current.CancellationToken;
        var deadline = _fixture.TimeProvider.GetUtcNow().AddDays(5);
        var ctx = await BuildAsync(
            clothing =>
                HoodieInBlackAndRed(clothing)
                    .AddClothingReceipt(HoodieBlackM, 1)
                    .AddClothingBatch(
                        "batch",
                        "Winterbestellung",
                        deadline,
                        [Hoodie],
                        expectedDeliveryText: "ca. Mitte Februar"
                    ),
            ct
        );

        var (_, result) = await ReadAsync(ctx, ctx.Clothing.Articles.IdOf(Hoodie), ct);

        Assert.All(
            result.Variants,
            variant => Assert.Equal(ClothingAvailability.InBatch, variant.Availability)
        );
        Assert.Equal(
            new ClothingShopBatchDto
            {
                OrderDeadline = deadline,
                ExpectedDeliveryText = "ca. Mitte Februar",
            },
            result.Batch
        );
    }

    [Fact]
    public async Task Should_ShowTheShelfAgain_When_TheBatchDeadlineIsReached()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(
            clothing =>
                HoodieInBlackAndRed(clothing)
                    .AddClothingReceipt(HoodieBlackM, 1)
                    .AddClothingBatch(
                        "batch",
                        "Winterbestellung",
                        _fixture.TimeProvider.GetUtcNow(),
                        [Hoodie]
                    ),
            ct
        );

        var (_, result) = await ReadAsync(ctx, ctx.Clothing.Articles.IdOf(Hoodie), ct);

        Assert.Null(result.Batch);
        Assert.Equal(ClothingAvailability.InStock, result.Variants[0].Availability);
    }

    private static async Task<(HttpResponseMessage, GetClothingArticleByIdResponse)> ReadAsync(
        SeededContext ctx,
        int articleId,
        CancellationToken ct
    )
    {
        var client = await ctx.Identity.ClientForAsync(Member, ct);
        var (response, result) = await client.GETAsync<
            GetClothingArticleById,
            GetClothingArticleByIdRequest,
            GetClothingArticleByIdResponse
        >(new() { ClothingArticleId = articleId });
        return (response, result);
    }

    private Task<SeededContext> BuildAsync(
        Action<ClothingSeedBuilder> clothing,
        CancellationToken ct
    ) => _fixture.BuildAsync(builder => WardenAndMember(builder).Clothing(clothing), ct);
}
