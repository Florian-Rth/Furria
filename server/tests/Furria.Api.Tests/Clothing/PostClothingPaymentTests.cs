using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;
using static Furria.Api.Tests.Clothing.ClothingPaymentSteps;

namespace Furria.Api.Tests.Clothing;

public sealed class PostClothingPaymentTests : IClassFixture<ApiTestFixture>
{
    private const int TotalCents = 73_00;

    private readonly ApiTestFixture _fixture;

    public PostClothingPaymentTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_BookTheCashAndLowerWhatIsOwed_When_TheWardenTakesPartOfIt()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var ctx = await _fixture.BuildAsync(
            builder => HandedOutHoodies(builder, now.AddDays(-1)),
            ct
        );

        var (response, result) = await PayAsync(ctx, 50_00, ct);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var order = await ManagedOrderAsync(ctx, ct);
        Assert.Equal(
            (TotalCents, 50_00, 23_00),
            (order.TotalCents, order.PaidCents, order.OwedCents)
        );
        var payment = Assert.Single(order.Payments);
        Assert.Equal(
            (result.ClothingPaymentId, 50_00, now, (int?)ctx.Identity.People.IdOf(Warden)),
            (
                payment.ClothingPaymentId,
                payment.AmountCents,
                payment.BookedAt,
                payment.BookedBy?.PersonId
            )
        );
    }

    [Fact]
    public async Task Should_BookTheCashOnce_When_TheSameRequestArrivesTwice()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder => HandedOutHoodies(builder, _fixture.TimeProvider.GetUtcNow().AddDays(-1)),
            ct
        );
        var requestKey = Guid.NewGuid();

        var (_, first) = await PayAsync(ctx, requestKey, TotalCents, ct);
        var (response, repeated) = await PayAsync(ctx, requestKey, TotalCents, ct);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(first.ClothingPaymentId, repeated.ClothingPaymentId);
        Assert.Single((await ManagedOrderAsync(ctx, ct)).Payments);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_TheCashExceedsWhatIsOwed()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder =>
                HandedOutHoodies(builder, _fixture.TimeProvider.GetUtcNow().AddDays(-1))
                    .Clothing(clothing => clothing.AddClothingPayment("first", PaidOrder, 70_00)),
            ct
        );

        var (response, _) = await PayAsync(ctx, 3_01, ct);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        Assert.Equal(3_00, (await ManagedOrderAsync(ctx, ct)).OwedCents);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_NothingIsOwed()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder =>
                HandedOutHoodies(builder, _fixture.TimeProvider.GetUtcNow().AddDays(-1))
                    .Clothing(clothing =>
                        clothing.AddClothingPayment("first", PaidOrder, TotalCents)
                    ),
            ct
        );

        var (response, _) = await PayAsync(ctx, 1_00, ct);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        Assert.Single((await ManagedOrderAsync(ctx, ct)).Payments);
    }

    private static Task<(HttpResponseMessage, PostClothingPaymentResponse)> PayAsync(
        SeededContext ctx,
        int amountCents,
        CancellationToken ct
    ) => PayAsync(ctx, Guid.NewGuid(), amountCents, ct);

    private static async Task<(HttpResponseMessage, PostClothingPaymentResponse)> PayAsync(
        SeededContext ctx,
        Guid requestKey,
        int amountCents,
        CancellationToken ct
    )
    {
        var client = await ctx.Identity.ClientForAsync(Warden, ct);
        var (response, result) = await client.POSTAsync<
            PostClothingPayment,
            PostClothingPaymentRequest,
            PostClothingPaymentResponse
        >(
            new()
            {
                ClothingOrderId = ctx.Clothing.Orders.IdOf(PaidOrder),
                RequestKey = requestKey,
                AmountCents = amountCents,
            }
        );
        return (response, result);
    }
}
