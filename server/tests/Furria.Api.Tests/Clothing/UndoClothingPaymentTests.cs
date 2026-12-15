using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;
using static Furria.Api.Tests.Clothing.ClothingPaymentSteps;

namespace Furria.Api.Tests.Clothing;

public sealed class UndoClothingPaymentTests : IClassFixture<ApiTestFixture>
{
    private const string Payment = "payment";

    private readonly ApiTestFixture _fixture;

    public UndoClothingPaymentTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_OweTheAmountAgainAndKeepThePayment_When_TheWardenUndoesIt()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var ctx = await BuildAsync(isUndone: false, ct);

        var response = await UndoAsync(ctx, ct);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        var order = await ManagedOrderAsync(ctx, ct);
        Assert.Equal((0, 73_00), (order.PaidCents, order.OwedCents));
        var payment = Assert.Single(order.Payments);
        Assert.Equal(
            ((DateTimeOffset?)now, (int?)ctx.Identity.People.IdOf(Warden)),
            (payment.UndoneAt, payment.UndoneBy?.PersonId)
        );
    }

    [Fact]
    public async Task Should_ReturnConflict_When_ThePaymentIsAlreadyUndone()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(isUndone: true, ct);

        var response = await UndoAsync(ctx, ct);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
    }

    private static async Task<HttpResponseMessage> UndoAsync(
        SeededContext ctx,
        CancellationToken ct
    )
    {
        var client = await ctx.Identity.ClientForAsync(Warden, ct);
        return await client.POSTAsync<UndoClothingPayment, UndoClothingPaymentRequest>(
            new() { ClothingPaymentId = ctx.Clothing.Payments.IdOf(Payment) }
        );
    }

    private Task<SeededContext> BuildAsync(bool isUndone, CancellationToken ct) =>
        _fixture.BuildAsync(
            builder =>
                HandedOutHoodies(builder, _fixture.TimeProvider.GetUtcNow().AddDays(-1))
                    .Clothing(clothing =>
                        clothing.AddClothingPayment(Payment, PaidOrder, 40_00, isUndone)
                    ),
            ct
        );
}
