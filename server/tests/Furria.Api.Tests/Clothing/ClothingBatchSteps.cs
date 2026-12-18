using Furria.Core.Clothing;
using Furria.Tests.Common.Builder;
using static Furria.Api.Tests.Clothing.ClothingCast;
using static Furria.Api.Tests.Clothing.ClothingStockSteps;

namespace Furria.Api.Tests.Clothing;

internal static class ClothingBatchSteps
{
    internal const string Batch = "batch";
    internal const string BatchTitle = "Winterbestellung";
    internal const string Polo = "polo";
    internal const string PoloM = "polo-m";
    internal const string PoloLine = "polo-line";
    internal const string PoloOrder = "polo-order";

    internal static readonly TimeSpan UntilDeadline = TimeSpan.FromDays(3);

    internal static SeedContextBuilder WaitingHoodiesAndPolo(
        SeedContextBuilder builder,
        DateTimeOffset now
    ) =>
        TwoWaitingForBlackM(builder, now)
            .Clothing(clothing =>
                clothing
                    .AddClothingArticle(Polo, "Vereinspolo", silhouette: ClothingSilhouette.Polo)
                    .AddClothingVariant(PoloM, Polo, "Weiß", "M", colourHex: "#FFFFFF")
                    .AddClothingOrder(PoloOrder, Member, now.AddDays(-3))
                    .AddClothingOrderLine(
                        PoloLine,
                        PoloOrder,
                        PoloM,
                        supply: ClothingSupply.Waiting
                    )
            );

    internal static SeedContextBuilder HoodieBatchWithTwoLines(
        SeedContextBuilder builder,
        DateTimeOffset now,
        DateTimeOffset orderDeadline,
        ClothingBatchState state = ClothingBatchState.Open
    ) =>
        WithSecondMember(WardenAndMember(builder))
            .Clothing(clothing =>
                HoodieInBlackAndRed(clothing)
                    .AddClothingBatch(Batch, BatchTitle, orderDeadline, [Hoodie], state)
                    .AddClothingOrder(NewerOrder, Member, now.AddDays(-1))
                    .AddClothingOrderLine(
                        NewerLine,
                        NewerOrder,
                        HoodieBlackM,
                        supply: ClothingSupply.Batch,
                        batchAlias: Batch
                    )
                    .AddClothingOrder(OlderOrder, SecondMember, now.AddDays(-2))
                    .AddClothingOrderLine(
                        OlderLine,
                        OlderOrder,
                        HoodieBlackM,
                        supply: ClothingSupply.Batch,
                        batchAlias: Batch
                    )
            );
}
