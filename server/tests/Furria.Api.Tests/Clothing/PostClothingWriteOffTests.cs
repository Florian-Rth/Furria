using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;

namespace Furria.Api.Tests.Clothing;

public sealed class PostClothingWriteOffTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public PostClothingWriteOffTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_TakeFreeUnitsOffTheShelf_When_TheWardenRetiresThem()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);
        var blackM = ctx.Clothing.Variants.IdOf(HoodieBlackM);

        var response = await WriteOffAsync(ctx, blackM, 2, ct);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx
            .Expected.ClothingVariant(blackM)
            .ToHaveMovements(
                (ClothingStockMovementKind.Receipt, 3),
                (ClothingStockMovementKind.WriteOff, -2)
            )
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_MoreWouldBeRetiredThanIsFree()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);
        var blackM = ctx.Clothing.Variants.IdOf(HoodieBlackM);

        var response = await WriteOffAsync(ctx, blackM, 3, ct);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        await ctx
            .Expected.ClothingVariant(blackM)
            .ToHaveMovements((ClothingStockMovementKind.Receipt, 3))
            .AssertAsync(ct);
    }

    private static async Task<HttpResponseMessage> WriteOffAsync(
        SeededContext ctx,
        int variantId,
        int quantity,
        CancellationToken ct
    )
    {
        var client = await ctx.Identity.ClientForAsync(Warden, ct);
        return await client.POSTAsync<PostClothingWriteOff, PostClothingWriteOffRequest>(
            new() { ClothingVariantId = variantId, Quantity = quantity }
        );
    }

    private Task<SeededContext> BuildAsync(CancellationToken ct) =>
        _fixture.BuildAsync(
            builder =>
                WardenAndMember(builder)
                    .Clothing(clothing =>
                        HoodieInBlackAndRed(clothing)
                            .AddClothingReceipt(HoodieBlackM, 3)
                            .AddClothingOrder(
                                "order",
                                Member,
                                _fixture.TimeProvider.GetUtcNow().AddDays(-1)
                            )
                            .AddClothingOrderLine("line", "order", HoodieBlackM)
                    ),
            ct
        );
}
