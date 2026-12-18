using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Builder;
using static Furria.Api.Tests.Clothing.ClothingCast;

namespace Furria.Api.Tests.Clothing;

internal static class ClothingPaymentSteps
{
    internal const string PaidOrder = "order";

    internal static SeedContextBuilder HandedOutHoodies(
        SeedContextBuilder builder,
        DateTimeOffset placedAt
    ) =>
        WardenAndMember(builder)
            .Clothing(clothing =>
                HoodieInBlackAndRed(clothing)
                    .AddClothingOrder(PaidOrder, Member, placedAt)
                    .AddClothingOrderLine(
                        "m",
                        PaidOrder,
                        HoodieBlackM,
                        state: ClothingOrderLineState.HandedOut
                    )
                    .AddClothingOrderLine(
                        "xxl",
                        PaidOrder,
                        HoodieBlackXxl,
                        state: ClothingOrderLineState.HandedOut
                    )
            );

    internal static async Task<ManagedClothingOrderDto> ManagedOrderAsync(
        SeededContext ctx,
        CancellationToken ct
    )
    {
        var client = await ctx.Identity.ClientForAsync(Warden, ct);
        var (_, result) = await client.GETAsync<
            GetManagedClothingOrderById,
            GetManagedClothingOrderByIdRequest,
            GetManagedClothingOrderByIdResponse
        >(new() { ClothingOrderId = ctx.Clothing.Orders.IdOf(PaidOrder) });
        return result.Order;
    }
}
