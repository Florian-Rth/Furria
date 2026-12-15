using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;

namespace Furria.Api.Tests.Clothing;

public sealed class PutClothingArticleTests : IClassFixture<ApiTestFixture>
{
    private const string OldGuard = "alte-garde";

    private readonly ApiTestFixture _fixture;

    public PutClothingArticleTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_RewriteTheArticleAndSwapItsGroups_When_TheWardenEditsIt()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(
            clothing =>
                clothing
                    .AddClothingArticle(Hoodie, "Vereinshoodie", groupAliases: [Guard, OldGuard])
                    .AddClothingVariant("hoodie-black-m", Hoodie, "Schwarz", "M"),
            ct
        );
        var articleId = ctx.Clothing.Articles.IdOf(Hoodie);

        var response = await PutAsync(
            ctx,
            EditOf(articleId, ctx.Groups.Groups.IdOf(Council), ctx.Groups.Groups.IdOf(OldGuard)),
            ct
        );

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx
            .Expected.ClothingArticle(articleId)
            .ToRead(
                "Elferratsweste",
                ClothingArticleKind.Sale,
                ClothingCategory.Uniform,
                45_00,
                ClothingSilhouette.UniformJacket,
                false
            )
            .ClothingArticle(articleId)
            .ToBeShownTo(
                ClothingAudience.Groups,
                ctx.Groups.Groups.IdOf(Council),
                ctx.Groups.Groups.IdOf(OldGuard)
            )
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_AnArticleWithOrdersTurnsIntoALoan()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(
            clothing =>
                clothing
                    .AddClothingArticle(Hoodie, "Vereinshoodie", groupAliases: [Guard])
                    .AddClothingVariant("hoodie-black-m", Hoodie, "Schwarz", "M")
                    .AddClothingOrder("order", Member, _fixture.TimeProvider.GetUtcNow())
                    .AddClothingOrderLine(
                        "line",
                        "order",
                        "hoodie-black-m",
                        supply: ClothingSupply.Waiting,
                        state: ClothingOrderLineState.Cancelled
                    ),
            ct
        );
        var articleId = ctx.Clothing.Articles.IdOf(Hoodie);

        var response = await PutAsync(
            ctx,
            EditOf(articleId, ctx.Groups.Groups.IdOf(Guard)) with
            {
                Kind = ClothingArticleKind.Loan,
                BasePriceCents = 0,
            },
            ct
        );

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnBadRequest_When_ALoanIsMadePersonalisable()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(
            clothing => clothing.AddClothingArticle(Hoodie, "Vereinshoodie", groupAliases: [Guard]),
            ct
        );
        var articleId = ctx.Clothing.Articles.IdOf(Hoodie);

        var response = await PutAsync(
            ctx,
            EditOf(articleId, ctx.Groups.Groups.IdOf(Guard)) with
            {
                Kind = ClothingArticleKind.Loan,
                BasePriceCents = 0,
                IsPersonalisable = true,
            },
            ct
        );

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Should_DropAllGroups_When_TheArticleOpensToEveryMember()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(
            clothing => clothing.AddClothingArticle(Hoodie, "Vereinshoodie", groupAliases: [Guard]),
            ct
        );
        var articleId = ctx.Clothing.Articles.IdOf(Hoodie);

        var response = await PutAsync(
            ctx,
            EditOf(articleId) with
            {
                Audience = ClothingAudience.AllMembers,
            },
            ct
        );

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx
            .Expected.ClothingArticle(articleId)
            .ToBeShownTo(ClothingAudience.AllMembers)
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_ANewlyChosenGroupIsArchived()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(
            clothing => clothing.AddClothingArticle(Hoodie, "Vereinshoodie", groupAliases: [Guard]),
            ct
        );

        var response = await PutAsync(
            ctx,
            EditOf(ctx.Clothing.Articles.IdOf(Hoodie), ctx.Groups.Groups.IdOf(OldGuard)),
            ct
        );

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_ASurchargedArticleIsTurnedIntoALoan()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(clothing => HoodieInBlackAndRed(clothing), ct);

        var response = await PutAsync(
            ctx,
            EditOf(ctx.Clothing.Articles.IdOf(Hoodie)) with
            {
                Kind = ClothingArticleKind.Loan,
                BasePriceCents = 0,
                Audience = ClothingAudience.AllMembers,
            },
            ct
        );

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_TheArticleIsArchived()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(
            clothing =>
                clothing.AddClothingArticle(
                    Hoodie,
                    "Vereinshoodie",
                    archivedAt: _fixture.TimeProvider.GetUtcNow().AddDays(-1)
                ),
            ct
        );

        var response = await PutAsync(
            ctx,
            EditOf(ctx.Clothing.Articles.IdOf(Hoodie), ctx.Groups.Groups.IdOf(Council)),
            ct
        );

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
    }

    private static PutClothingArticleRequest EditOf(int articleId, params int[] groupIds) =>
        new()
        {
            ClothingArticleId = articleId,
            Name = "Elferratsweste",
            Kind = ClothingArticleKind.Sale,
            Category = ClothingCategory.Uniform,
            BasePriceCents = 45_00,
            Silhouette = ClothingSilhouette.UniformJacket,
            IsPersonalisable = false,
            Audience = ClothingAudience.Groups,
            GroupIds = groupIds,
        };

    private static async Task<HttpResponseMessage> PutAsync(
        SeededContext ctx,
        PutClothingArticleRequest request,
        CancellationToken ct
    )
    {
        var client = await ctx.Identity.ClientForAsync(Warden, ct);
        return await client.PUTAsync<PutClothingArticle, PutClothingArticleRequest>(request);
    }

    private Task<SeededContext> BuildAsync(
        Action<ClothingSeedBuilder> clothing,
        CancellationToken ct
    ) =>
        _fixture.BuildAsync(
            builder =>
                WardenAndMember(builder)
                    .Groups(groups =>
                        groups.AddGroup(
                            OldGuard,
                            "Alte Garde",
                            archivedOn: new DateOnly(2020, 1, 1)
                        )
                    )
                    .Clothing(clothing),
            ct
        );
}
