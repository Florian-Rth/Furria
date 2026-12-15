using Furria.Core.Clothing;
using Furria.Tests.Common.Builder;
using static Furria.Api.Tests.Clothing.ClothingCast;

namespace Furria.Api.Tests.Clothing;

internal static class ClothingStockSteps
{
    internal const string OlderOrder = "older";
    internal const string NewerOrder = "newer";
    internal const string OlderLine = "older-line";
    internal const string NewerLine = "newer-line";

    internal static SeedContextBuilder TwoWaitingForBlackM(
        SeedContextBuilder builder,
        DateTimeOffset now
    ) =>
        WithSecondMember(WardenAndMember(builder))
            .Clothing(clothing =>
                HoodieInBlackAndRed(clothing)
                    .AddClothingOrder(NewerOrder, Member, now.AddDays(-1))
                    .AddClothingOrderLine(
                        NewerLine,
                        NewerOrder,
                        HoodieBlackM,
                        supply: ClothingSupply.Waiting
                    )
                    .AddClothingOrder(OlderOrder, SecondMember, now.AddDays(-2))
                    .AddClothingOrderLine(
                        OlderLine,
                        OlderOrder,
                        HoodieBlackM,
                        supply: ClothingSupply.Waiting
                    )
            );
}
