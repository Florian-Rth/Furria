using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;

namespace Furria.Api.Tests.Clothing;

public sealed class RetireClothingLoanTests : IClassFixture<ApiTestFixture>
{
    private const string Loan = "loan";

    private static readonly DateOnly Since = new(2025, 11, 11);

    private readonly ApiTestFixture _fixture;

    public RetireClothingLoanTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_EndTheLoanWithoutAStockMovement_When_TheWardenRetiresThePiece()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(endedOn: null, ct);

        var response = await RetireAsync(ctx, ct);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var (_, mine) = await member.GETAsync<GetMyClothingOrders, GetMyClothingOrdersResponse>();
        Assert.Empty(mine.MyLoans);
        await ctx
            .Expected.ClothingVariant(ctx.Clothing.Variants.IdOf(Uniform38))
            .ToHaveMovements()
            .ClothingVariant(ctx.Clothing.Variants.IdOf(Uniform38))
            .ToStandAt(onHand: 0, reserved: 0)
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_RecordWhoEndedTheLoan_When_TheWardenRetiresThePiece()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(endedOn: null, ct);

        await RetireAsync(ctx, ct);

        await ctx
            .Expected.ClothingLoan(ctx.Clothing.Loans.IdOf(Loan))
            .ToBeEndedBy(
                ctx.Identity.People.IdOf(Warden),
                ClothingLoanEnding.Retired,
                _fixture.Today
            )
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_TheLoanHasEnded()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(endedOn: Since.AddDays(10), ct);

        var response = await RetireAsync(ctx, ct);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
    }

    [Fact]
    public async Task Should_EndTheLoanOnce_When_ItIsTakenBackAndRetiredAtOnce()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(endedOn: null, ct);
        var uniform38 = ctx.Clothing.Variants.IdOf(Uniform38);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var loanId = ctx.Clothing.Loans.IdOf(Loan);

        var responses = await _fixture.WhileClothingVariantIsLockedAsync(
            uniform38,
            waitingSessions: 2,
            () =>
                Task.WhenAll(
                    warden.POSTAsync<ReturnClothingLoan, ReturnClothingLoanRequest>(
                        new() { ClothingLoanId = loanId }
                    ),
                    warden.POSTAsync<RetireClothingLoan, RetireClothingLoanRequest>(
                        new() { ClothingLoanId = loanId }
                    )
                ),
            ct
        );

        Assert.Equal(
            [HttpStatusCode.NoContent, HttpStatusCode.Conflict],
            responses.Select(response => response.StatusCode).Order()
        );
        var returned = responses[0].StatusCode == HttpStatusCode.NoContent;
        await ctx
            .Expected.ClothingVariant(uniform38)
            .ToStandAt(onHand: returned ? 1 : 0, reserved: 0)
            .AssertAsync(ct);
    }

    private static async Task<HttpResponseMessage> RetireAsync(
        SeededContext ctx,
        CancellationToken ct
    )
    {
        var client = await ctx.Identity.ClientForAsync(Warden, ct);
        return await client.POSTAsync<RetireClothingLoan, RetireClothingLoanRequest>(
            new() { ClothingLoanId = ctx.Clothing.Loans.IdOf(Loan) }
        );
    }

    private Task<SeededContext> BuildAsync(DateOnly? endedOn, CancellationToken ct) =>
        _fixture.BuildAsync(
            builder =>
                WardenAndMember(builder)
                    .Clothing(clothing =>
                        GuardUniform(clothing)
                            .AddClothingLoan(Loan, Member, Uniform38, Since, endedOn)
                    ),
            ct
        );
}
