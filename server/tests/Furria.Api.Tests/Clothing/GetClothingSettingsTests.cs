using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;

namespace Furria.Api.Tests.Clothing;

public sealed class GetClothingSettingsTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public GetClothingSettingsTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_ChargeNothingForPrinting_When_TheWardenNeverSetARate()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);

        var (response, result) = await warden.GETAsync<
            GetClothingSettings,
            GetClothingSettingsResponse
        >();

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(0, result.PrintRateCentsPerCm);
    }

    [Fact]
    public async Task Should_ReadTheSavedRate_When_TheWardenSetOne()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        await warden.PUTAsync<PutClothingSettings, PutClothingSettingsRequest>(
            new() { PrintRateCentsPerCm = 45 }
        );

        var (_, result) = await warden.GETAsync<GetClothingSettings, GetClothingSettingsResponse>();

        Assert.Equal(45, result.PrintRateCentsPerCm);
    }
}
