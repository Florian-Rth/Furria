using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingBatchSteps;
using static Furria.Api.Tests.Clothing.ClothingCast;
using static Furria.Api.Tests.Clothing.ClothingStockSteps;

namespace Furria.Api.Tests.Clothing;

public sealed class GetClothingBatchSupplierListTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public GetClothingBatchSupplierListTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_ListOnlyTheVariantsToOrderWithTheirTotals_When_TheBatchIsClosed()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var ctx = await _fixture.BuildAsync(
            builder =>
                HoodieBatchWithTwoLines(builder, now, now.AddHours(-1))
                    .Clothing(clothing =>
                        clothing.AddClothingBatchStockQuantity(Batch, HoodieRedM, 3)
                    ),
            ct
        );

        var client = await ctx.Identity.ClientForAsync(Warden, ct);
        var (response, result) = await client.GETAsync<
            GetClothingBatchSupplierList,
            GetClothingBatchSupplierListRequest,
            GetClothingBatchSupplierListResponse
        >(new() { ClothingBatchId = ctx.Clothing.Batches.IdOf(Batch) });

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var hoodieId = ctx.Clothing.Articles.IdOf(Hoodie);
        Assert.Equal(
            [
                (hoodieId, "Vereinshoodie", "Schwarz", "M", 2, 0, 2),
                (hoodieId, "Vereinshoodie", "Rot", "M", 0, 3, 3),
            ],
            result.Rows.Select(row =>
                (
                    row.ClothingArticleId,
                    row.ArticleName,
                    row.ColourName,
                    row.Size,
                    row.LineCount,
                    row.StockQuantity,
                    row.Total
                )
            )
        );
        Assert.Equal(5, result.Total);
    }

    [Fact]
    public async Task Should_KeepTheCountsSentToTheSupplier_When_ALineIsCancelledAfterOrdering()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var ctx = await _fixture.BuildAsync(
            builder =>
                HoodieBatchWithTwoLines(builder, now, now.AddHours(-1))
                    .Clothing(clothing =>
                        clothing.AddClothingBatchStockQuantity(Batch, HoodieRedM, 3)
                    ),
            ct
        );
        var batchId = ctx.Clothing.Batches.IdOf(Batch);
        var client = await ctx.Identity.ClientForAsync(Warden, ct);
        await client.POSTAsync<MarkClothingBatchOrdered, MarkClothingBatchOrderedRequest>(
            new() { ClothingBatchId = batchId }
        );
        await client.POSTAsync<CancelClothingOrderLine, CancelClothingOrderLineRequest>(
            new() { ClothingOrderLineId = ctx.Clothing.Lines.IdOf(NewerLine) }
        );

        var (response, result) = await ReadAsync(client, batchId);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(
            [("Schwarz", "M", 2, 0, 2), ("Rot", "M", 0, 3, 3)],
            result.Rows.Select(row =>
                (row.ColourName, row.Size, row.LineCount, row.StockQuantity, row.Total)
            )
        );
        Assert.Equal(5, result.Total);
    }

    private static Task<TestResult<GetClothingBatchSupplierListResponse>> ReadAsync(
        HttpClient client,
        int batchId
    ) =>
        client.GETAsync<
            GetClothingBatchSupplierList,
            GetClothingBatchSupplierListRequest,
            GetClothingBatchSupplierListResponse
        >(new() { ClothingBatchId = batchId });
}
