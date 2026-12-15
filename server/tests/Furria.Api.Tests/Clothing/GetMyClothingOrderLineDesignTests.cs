using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;
using static Furria.Api.Tests.Clothing.DesignSteps;
using static Furria.Api.Tests.Clothing.PrintSteps;

namespace Furria.Api.Tests.Clothing;

public sealed class GetMyClothingOrderLineDesignTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public GetMyClothingOrderLineDesignTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_ReturnTheWholeDesignWithItsGeometry_When_TheMemberOpensHerOwnLine()
    {
        var ct = TestContext.Current.CancellationToken;
        var (ctx, shirt) = await BuildAsync(ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var orderId = await OrderDesignAsync(
            member,
            shirt,
            Design(
                On(
                    shirt.BackAreaId,
                    TextLayer(shirt.WhiteFoilId, "MIRA", xMm: 12.5, yMm: 4, rotationDeg: 5)
                )
            )
        );
        var lineId = (await MyLinesAsync(member, orderId))[0].ClothingOrderLineId;

        var (response, result) = await ReadAsync(member, orderId, lineId);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var area = Assert.Single(result.Design.Areas);
        Assert.Equal(
            (shirt.BackAreaId, "Rücken oben", PrintSide.Back, 300, 100, 5 * RateCentsPerCm),
            (
                area.PrintAreaId,
                area.Name,
                area.Side,
                area.MaxWidthMm,
                area.MaxHeightMm,
                area.PriceCents
            )
        );
        var layer = Assert.Single(area.Layers);
        Assert.Equal(
            (
                DesignLayerKind.Text,
                12.5,
                4.0,
                5.0,
                1.0,
                (int?)shirt.WhiteFoilId,
                "MIRA",
                (PlotFont?)PlotFont.Block,
                Outline20By42
            ),
            (
                layer.Kind,
                layer.XMm,
                layer.YMm,
                layer.RotationDeg,
                layer.Scale,
                layer.PlotFoilId,
                layer.Text,
                layer.FontKey,
                layer.PathData
            )
        );
    }

    [Fact]
    public async Task Should_CarryTheLogosArtwork_When_TheDesignHoldsAVectorLogo()
    {
        var ct = TestContext.Current.CancellationToken;
        var (ctx, shirt) = await BuildAsync(ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var logoId = await MyLogoAsync(member, "Stern");
        var orderId = await OrderDesignAsync(
            member,
            shirt,
            Design(On(shirt.BreastAreaId, LogoLayer(logoId, shirt.WhiteFoilId, 40, 20)))
        );
        var lineId = (await MyLinesAsync(member, orderId))[0].ClothingOrderLineId;

        var (_, result) = await ReadAsync(member, orderId, lineId);

        var layer = Assert.Single(Assert.Single(result.Design.Areas).Layers);
        Assert.Equal(
            ((int?)logoId, 40.0, 20.0, PrintLogoKind.Vector),
            (layer.PrintLogoId, layer.BoxWidthMm, layer.BoxHeightMm, layer.Logo!.Kind)
        );
        Assert.Contains("M0 0H100V50H0Z", layer.Logo.SvgMarkup);
    }

    [Fact]
    public async Task Should_ReturnNotFound_When_TheOrderIsAnotherMembers()
    {
        var ct = TestContext.Current.CancellationToken;
        var (ctx, shirt) = await BuildAsync(ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var orderId = await OrderDesignAsync(member, shirt, NameOnTheBack(shirt));
        var lineId = (await MyLinesAsync(member, orderId))[0].ClothingOrderLineId;
        var other = await ctx.Identity.ClientForAsync(SecondMember, ct);

        var (response, _) = await ReadAsync(other, orderId, lineId);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnNotFound_When_TheLineBelongsToAnotherOrder()
    {
        var ct = TestContext.Current.CancellationToken;
        var (ctx, shirt) = await BuildAsync(ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var firstOrderId = await OrderDesignAsync(member, shirt, NameOnTheBack(shirt));
        var secondOrderId = await OrderDesignAsync(member, shirt, NameOnTheBack(shirt));
        var lineId = (await MyLinesAsync(member, secondOrderId))[0].ClothingOrderLineId;

        var (response, _) = await ReadAsync(member, firstOrderId, lineId);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnNotFound_When_TheLineIsNotPersonalised()
    {
        var ct = TestContext.Current.CancellationToken;
        var (ctx, shirt) = await BuildAsync(ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var (_, placed) = await member.POSTAsync<
            PostClothingOrder,
            PostClothingOrderRequest,
            PostClothingOrderResponse
        >(
            new()
            {
                RequestKey = Guid.NewGuid(),
                Lines = [new() { ClothingVariantId = shirt.VariantId, Quantity = 1 }],
            }
        );
        var lineId = (await MyLinesAsync(member, placed.ClothingOrderId))[0].ClothingOrderLineId;

        var (response, _) = await ReadAsync(member, placed.ClothingOrderId, lineId);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    private static async Task<(
        HttpResponseMessage,
        GetMyClothingOrderLineDesignResponse
    )> ReadAsync(HttpClient client, int orderId, int lineId)
    {
        var (response, result) = await client.GETAsync<
            GetMyClothingOrderLineDesign,
            GetMyClothingOrderLineDesignRequest,
            GetMyClothingOrderLineDesignResponse
        >(new() { ClothingOrderId = orderId, ClothingOrderLineId = lineId });
        return (response, result);
    }

    private async Task<(SeededContext, ShirtSetup)> BuildAsync(CancellationToken ct)
    {
        var ctx = await _fixture.BuildAsync(
            builder => WithSecondMember(WardenMemberShirtAndHoodie(builder)),
            ct
        );
        return (ctx, await PersonalisableShirtAsync(ctx, ct));
    }
}
