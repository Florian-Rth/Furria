using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;
using static Furria.Api.Tests.Push.SubscribedDevices;

namespace Furria.Api.Tests.Clothing;

public sealed class ReturnClothingLoanTests : IClassFixture<ApiTestFixture>
{
    private const string Loan = "loan";
    private const string WaitingLine = "waiting-line";

    private static readonly DateOnly Since = new(2025, 11, 11);

    private readonly ApiTestFixture _fixture;

    public ReturnClothingLoanTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_PutThePieceBackAndServeTheWaitingLine_When_TheWardenTakesItBack()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var ctx = await BuildAsync(endedOn: null, ct);
        var waitersPhone = await SubscribedDeviceAsync(ctx, Member, "clothing-return-mira", ct);

        var response = await ReturnAsync(ctx, ct);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx
            .Expected.ClothingVariant(ctx.Clothing.Variants.IdOf(Uniform38))
            .ToHaveMovements((ClothingStockMovementKind.Return, 1))
            .ClothingOrderLine(ctx.Clothing.Lines.IdOf(WaitingLine))
            .ToBe(ClothingSupply.Stock, true, ClothingOrderLineState.Open, now)
            .AssertAsync(ct);
        Assert.Empty(await LoansAsync(ctx, ct));
        await _fixture.PushesDrainedAsync(ct);
        var push = Assert.Single(PushesAt(_fixture, waitersPhone));
        Assert.Equal($"/clothing/orders/{ctx.Clothing.Orders.IdOf("order")}", UrlOf(push));
    }

    [Fact]
    public async Task Should_RecordWhoEndedTheLoan_When_TheWardenTakesItBack()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(endedOn: null, ct);

        await ReturnAsync(ctx, ct);

        await ctx
            .Expected.ClothingLoan(ctx.Clothing.Loans.IdOf(Loan))
            .ToBeEndedBy(
                ctx.Identity.People.IdOf(Warden),
                ClothingLoanEnding.Returned,
                _fixture.Today
            )
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_TheLoanHasEnded()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(endedOn: Since.AddDays(10), ct);

        var response = await ReturnAsync(ctx, ct);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        await ctx
            .Expected.ClothingVariant(ctx.Clothing.Variants.IdOf(Uniform38))
            .ToHaveMovements()
            .AssertAsync(ct);
    }

    private static async Task<HttpResponseMessage> ReturnAsync(
        SeededContext ctx,
        CancellationToken ct
    )
    {
        var client = await ctx.Identity.ClientForAsync(Warden, ct);
        return await client.POSTAsync<ReturnClothingLoan, ReturnClothingLoanRequest>(
            new() { ClothingLoanId = ctx.Clothing.Loans.IdOf(Loan) }
        );
    }

    private static async Task<IReadOnlyList<ManagedClothingLoanDto>> LoansAsync(
        SeededContext ctx,
        CancellationToken ct
    )
    {
        var client = await ctx.Identity.ClientForAsync(Warden, ct);
        var (_, result) = await client.GETAsync<
            GetClothingLoans,
            GetClothingLoansRequest,
            GetClothingLoansResponse
        >(new());
        return result.Loans;
    }

    private Task<SeededContext> BuildAsync(DateOnly? endedOn, CancellationToken ct) =>
        _fixture.BuildAsync(
            builder =>
                WithSecondMember(WardenAndMember(builder))
                    .Clothing(clothing =>
                        GuardUniform(clothing)
                            .AddClothingLoan(Loan, SecondMember, Uniform38, Since, endedOn)
                            .AddClothingOrder(
                                "order",
                                Member,
                                _fixture.TimeProvider.GetUtcNow().AddDays(-1)
                            )
                            .AddClothingOrderLine(
                                WaitingLine,
                                "order",
                                Uniform38,
                                supply: ClothingSupply.Waiting
                            )
                    ),
            ct
        );
}
