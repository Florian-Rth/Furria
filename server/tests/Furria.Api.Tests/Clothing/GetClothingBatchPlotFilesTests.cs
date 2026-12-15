using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingBatchSteps;
using static Furria.Api.Tests.Clothing.ClothingCast;
using static Furria.Api.Tests.Clothing.DesignSteps;
using static Furria.Api.Tests.Clothing.PrintSteps;

namespace Furria.Api.Tests.Clothing;

public sealed class GetClothingBatchPlotFilesTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public GetClothingBatchPlotFilesTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_HoldEveryPersonalisedPieceOfTheBatch_When_TheWardenDownloadsTheBatch()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var ctx = await _fixture.BuildAsync(
            builder =>
                WithSecondMember(WardenMemberAndShirt(builder))
                    .Clothing(clothing =>
                        clothing.AddClothingBatch(Batch, BatchTitle, now.AddDays(3), [Shirt])
                    ),
            ct
        );
        var shirt = await PersonalisableShirtAsync(ctx, ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var mira = await ctx.Identity.ClientForAsync(Member, ct);
        var jonas = await ctx.Identity.ClientForAsync(SecondMember, ct);
        var miraOrder = await OrderDesignAsync(mira, shirt.VariantId, NameOnTheBack(shirt));
        var jonasOrder = await OrderDesignAsync(jonas, shirt.VariantId, NameOnTheBack(shirt));

        var entries = await ZipEntriesAsync(
            await warden.GETAsync<GetClothingBatchPlotFiles, GetClothingBatchPlotFilesRequest>(
                new() { ClothingBatchId = ctx.Clothing.Batches.IdOf(Batch) }
            )
        );

        var miraLine = (await MyLinesAsync(mira, miraOrder))[0].ClothingOrderLineId;
        var jonasLine = (await MyLinesAsync(jonas, jonasOrder))[0].ClothingOrderLineId;
        Assert.Equal(
            [$"{miraLine}-mira-maier-ruecken-oben.svg", $"{jonasLine}-jonas-jung-ruecken-oben.svg"],
            entries.Keys.Order()
        );
    }
}
