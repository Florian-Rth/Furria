using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;

namespace Furria.Api.Tests.Clothing;

public sealed class CancelClothingOrderLineTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public CancelClothingOrderLineTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_HandTheFreedUnitToTheOldestWaitingLine_When_TheWardenCancelsAReservedLine()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var ctx = await _fixture.BuildAsync(
            builder =>
                WithSecondMember(WardenAndMember(builder))
                    .Clothing(clothing =>
                        HoodieInBlackAndRed(clothing)
                            .AddClothingReceipt(HoodieBlackM, 1)
                            .AddClothingOrder("mira-order", Member, now.AddDays(-3))
                            .AddClothingOrderLine("mira-line", "mira-order", HoodieBlackM)
                            .AddClothingOrder("jonas-order", SecondMember, now.AddDays(-2))
                            .AddClothingOrderLine(
                                "jonas-line",
                                "jonas-order",
                                HoodieBlackM,
                                supply: ClothingSupply.Waiting
                            )
                            .AddClothingOrder("late-order", Member, now.AddDays(-1))
                            .AddClothingOrderLine(
                                "late-line",
                                "late-order",
                                HoodieBlackM,
                                supply: ClothingSupply.Waiting
                            )
                    ),
            ct
        );

        var response = await CancelAsync(ctx, ctx.Clothing.Lines.IdOf("mira-line"), ct);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx
            .Expected.ClothingOrderLine(ctx.Clothing.Lines.IdOf("mira-line"))
            .ToBeCancelledBy(ctx.Identity.People.IdOf(Warden), now)
            .ClothingOrderLine(ctx.Clothing.Lines.IdOf("jonas-line"))
            .ToBe(ClothingSupply.Stock, true, ClothingOrderLineState.Open, now)
            .ClothingOrderLine(ctx.Clothing.Lines.IdOf("late-line"))
            .ToBe(ClothingSupply.Waiting, false, ClothingOrderLineState.Open, null)
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_TheLineIsAlreadyCancelled()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder =>
                WardenAndMember(builder)
                    .Clothing(clothing =>
                        HoodieInBlackAndRed(clothing)
                            .AddClothingOrder(
                                "order",
                                Member,
                                _fixture.TimeProvider.GetUtcNow().AddDays(-1)
                            )
                            .AddClothingOrderLine(
                                "line",
                                "order",
                                HoodieBlackM,
                                supply: ClothingSupply.Waiting,
                                state: ClothingOrderLineState.Cancelled
                            )
                    ),
            ct
        );

        var response = await CancelAsync(ctx, ctx.Clothing.Lines.IdOf("line"), ct);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
    }

    private static async Task<HttpResponseMessage> CancelAsync(
        SeededContext ctx,
        int lineId,
        CancellationToken ct
    )
    {
        var client = await ctx.Identity.ClientForAsync(Warden, ct);
        return await client.POSTAsync<CancelClothingOrderLine, CancelClothingOrderLineRequest>(
            new() { ClothingOrderLineId = lineId }
        );
    }
}
