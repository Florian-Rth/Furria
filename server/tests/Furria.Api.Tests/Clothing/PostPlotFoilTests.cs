using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;

namespace Furria.Api.Tests.Clothing;

public sealed class PostPlotFoilTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public PostPlotFoilTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_KeepTheFoil_When_TheWardenAddsOne()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);

        var (response, result) = await warden.POSTAsync<
            PostPlotFoil,
            PostPlotFoilRequest,
            PostPlotFoilResponse
        >(
            new()
            {
                Name = " Glitzergold ",
                ColourHex = "#c9a227",
                Material = PlotFoilMaterial.Glitter,
                IsInStock = true,
                SortOrder = 4,
            }
        );

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        await ctx
            .Expected.PlotFoil(result.PlotFoilId)
            .ToRead("Glitzergold", "#C9A227", PlotFoilMaterial.Glitter, true, 4)
            .AssertAsync(ct);
    }

    [Theory]
    [InlineData("Gold", "gold")]
    [InlineData("", "#C9A227")]
    public async Task Should_ReturnBadRequest_When_TheNameOrColourIsUnusable(
        string name,
        string colourHex
    )
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);

        var (response, _) = await warden.POSTAsync<
            PostPlotFoil,
            PostPlotFoilRequest,
            PostPlotFoilResponse
        >(
            new()
            {
                Name = name,
                ColourHex = colourHex,
                Material = PlotFoilMaterial.Flex,
                IsInStock = true,
                SortOrder = 1,
            }
        );

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }
}
