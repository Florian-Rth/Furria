using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;

namespace Furria.Api.Tests.Clothing;

public sealed class PostClothingLoanTests : IClassFixture<ApiTestFixture>
{
    private static readonly DateOnly BeforeTheApp = new(2019, 11, 11);

    private readonly ApiTestFixture _fixture;

    public PostClothingLoanTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_RecordTheLoanWithoutTouchingStock_When_TheWardenEntersAPieceOutBeforeTheApp()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);
        var uniform38 = ctx.Clothing.Variants.IdOf(Uniform38);

        var (response, result) = await RecordAsync(ctx, uniform38, BeforeTheApp, ct);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var (_, mine) = await member.GETAsync<GetMyClothingOrders, GetMyClothingOrdersResponse>();
        var loan = Assert.Single(mine.MyLoans);
        Assert.Equal((result.ClothingLoanId, BeforeTheApp), (loan.ClothingLoanId, loan.SinceOn));
        await ctx.Expected.ClothingVariant(uniform38).ToHaveMovements().AssertAsync(ct);
    }

    [Fact]
    public async Task Should_RecordTheLoanOnce_When_TheSameRequestArrivesTwice()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);
        var uniform38 = ctx.Clothing.Variants.IdOf(Uniform38);
        var requestKey = Guid.NewGuid();

        var (_, first) = await RecordAsync(ctx, requestKey, uniform38, BeforeTheApp, ct);
        var (response, repeated) = await RecordAsync(ctx, requestKey, uniform38, BeforeTheApp, ct);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(first.ClothingLoanId, repeated.ClothingLoanId);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var (_, mine) = await member.GETAsync<GetMyClothingOrders, GetMyClothingOrdersResponse>();
        Assert.Single(mine.MyLoans);
    }

    [Fact]
    public async Task Should_ReturnUnprocessable_When_TheArticleIsBought()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);

        var (response, _) = await RecordAsync(
            ctx,
            ctx.Clothing.Variants.IdOf(HoodieBlackM),
            BeforeTheApp,
            ct
        );

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnUnprocessable_When_TheLoanStartsTomorrow()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);

        var (response, _) = await RecordAsync(
            ctx,
            ctx.Clothing.Variants.IdOf(Uniform38),
            _fixture.Today.AddDays(1),
            ct
        );

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
    }

    [Fact]
    public async Task Should_WaitForTheVariant_When_ItsArticleIsBeingChanged()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);
        var uniform38 = ctx.Clothing.Variants.IdOf(Uniform38);
        await ctx.Identity.ClientForAsync(Warden, ct);

        var (response, _) = await _fixture.WhileClothingVariantIsLockedAsync(
            uniform38,
            waitingSessions: 1,
            () => RecordAsync(ctx, uniform38, BeforeTheApp, ct),
            ct
        );

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    private static Task<(HttpResponseMessage, PostClothingLoanResponse)> RecordAsync(
        SeededContext ctx,
        int variantId,
        DateOnly sinceOn,
        CancellationToken ct
    ) => RecordAsync(ctx, Guid.NewGuid(), variantId, sinceOn, ct);

    private static async Task<(HttpResponseMessage, PostClothingLoanResponse)> RecordAsync(
        SeededContext ctx,
        Guid requestKey,
        int variantId,
        DateOnly sinceOn,
        CancellationToken ct
    )
    {
        var client = await ctx.Identity.ClientForAsync(Warden, ct);
        var (response, result) = await client.POSTAsync<
            PostClothingLoan,
            PostClothingLoanRequest,
            PostClothingLoanResponse
        >(
            new()
            {
                PersonId = ctx.Identity.People.IdOf(Member),
                RequestKey = requestKey,
                ClothingVariantId = variantId,
                SinceOn = sinceOn,
            }
        );
        return (response, result);
    }

    private Task<SeededContext> BuildAsync(CancellationToken ct) =>
        _fixture.BuildAsync(
            builder =>
                WardenAndMember(builder)
                    .Clothing(clothing => GuardUniform(HoodieInBlackAndRed(clothing))),
            ct
        );
}
