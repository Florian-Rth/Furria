using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Api.Endpoints.Persons;
using Furria.Application.Authorization;
using Furria.Core.Clothing;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;
using static Furria.Api.Tests.Clothing.DesignSteps;
using static Furria.Api.Tests.Clothing.PrintSteps;

namespace Furria.Api.Tests.Clothing;

public sealed class GetManagedClothingOrderLineDesignTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public GetManagedClothingOrderLineDesignTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_ReturnTheMembersDesignWithItsOutlines_When_TheWardenOpensALine()
    {
        var ct = TestContext.Current.CancellationToken;
        var (ctx, shirt) = await BuildAsync(ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var orderId = await OrderDesignAsync(member, shirt, NameOnTheBack(shirt));
        var lineId = (await MyLinesAsync(member, orderId))[0].ClothingOrderLineId;

        var (response, result) = await ReadAsync(warden, orderId, lineId);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var layer = Assert.Single(Assert.Single(result.Design.Areas).Layers);
        Assert.Equal(("MIRA", Outline20By42), (layer.Text, layer.PathData));
        Assert.Equal(5 * RateCentsPerCm, result.Design.PrintPriceCents);
    }

    [Fact]
    public async Task Should_BlankTheTextsAndTheirOutlines_When_TheOrdererIsErased()
    {
        var ct = TestContext.Current.CancellationToken;
        var (ctx, shirt) = await BuildAsync(ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var orderId = await OrderDesignAsync(
            member,
            shirt,
            Design(
                On(shirt.BackAreaId, TextLayer(shirt.WhiteFoilId, "MIRA")),
                On(shirt.BreastAreaId, ShapeLayer(shirt.WhiteFoilId))
            )
        );
        var lineId = (await MyLinesAsync(member, orderId))[0].ClothingOrderLineId;

        await EraseAsync(warden, ctx.Identity.People.IdOf(Member));

        var (_, result) = await ReadAsync(warden, orderId, lineId);
        Assert.Equal(
            [(DesignLayerKind.Text, null, null), (DesignLayerKind.Shape, null, Outline20By42)],
            result
                .Design.Areas.SelectMany(area => area.Layers)
                .Select(layer => (layer.Kind, layer.Text, layer.PathData))
        );
        var (_, order) = await warden.GETAsync<
            GetManagedClothingOrderById,
            GetManagedClothingOrderByIdRequest,
            GetManagedClothingOrderByIdResponse
        >(new() { ClothingOrderId = orderId });
        Assert.Null(order.Order.Lines[0].Design!.Areas[0].Layers[0].Text);
    }

    private static ClothingDesignLayerDataDto ShapeLayer(int plotFoilId) =>
        TextLayer(plotFoilId) with
        {
            Kind = DesignLayerKind.Shape,
            Text = null,
            FontKey = null,
        };

    private static async Task EraseAsync(HttpClient warden, int personId)
    {
        var (response, _) = await warden.DELETEAsync<
            DeletePersonById,
            DeletePersonByIdRequest,
            EmptyResponse
        >(new() { PersonId = personId, Password = ApiTestFixture.SeededAccountPassword });
        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
    }

    private static async Task<(
        HttpResponseMessage,
        GetManagedClothingOrderLineDesignResponse
    )> ReadAsync(HttpClient client, int orderId, int lineId)
    {
        var (response, result) = await client.GETAsync<
            GetManagedClothingOrderLineDesign,
            GetManagedClothingOrderLineDesignRequest,
            GetManagedClothingOrderLineDesignResponse
        >(new() { ClothingOrderId = orderId, ClothingOrderLineId = lineId });
        return (response, result);
    }

    private async Task<(SeededContext, ShirtSetup)> BuildAsync(CancellationToken ct)
    {
        var ctx = await _fixture.BuildAsync(
            builder =>
                WardenMemberShirtAndHoodie(builder)
                    .Roles(roles =>
                        roles.AddRoleWithHolder(
                            "loeschen",
                            "greta-loeschen",
                            "Löschen",
                            Warden,
                            FurriaPermissions.PersonsDelete
                        )
                    ),
            ct
        );
        return (ctx, await PersonalisableShirtAsync(ctx, ct));
    }
}
