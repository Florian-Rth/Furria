using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;

namespace Furria.Api.Tests.Clothing;

public sealed class PutClothingSettingsTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public PutClothingSettingsTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_KeepTheLatestRate_When_TheWardenSavesTwice()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        await warden.PUTAsync<PutClothingSettings, PutClothingSettingsRequest>(
            new() { PrintRateCentsPerCm = 40 }
        );

        var response = await warden.PUTAsync<PutClothingSettings, PutClothingSettingsRequest>(
            new() { PrintRateCentsPerCm = 55 }
        );

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx.Expected.ClothingSettings().ToChargePerCm(55).AssertAsync(ct);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(10_000)]
    public async Task Should_AcceptTheRate_When_ItSitsOnABound(int printRateCentsPerCm)
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);

        var response = await warden.PUTAsync<PutClothingSettings, PutClothingSettingsRequest>(
            new() { PrintRateCentsPerCm = printRateCentsPerCm }
        );

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx.Expected.ClothingSettings().ToChargePerCm(printRateCentsPerCm).AssertAsync(ct);
    }

    [Theory]
    [InlineData(-1)]
    [InlineData(10_001)]
    public async Task Should_ReturnBadRequest_When_TheRateLeavesItsBounds(int printRateCentsPerCm)
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);

        var response = await warden.PUTAsync<PutClothingSettings, PutClothingSettingsRequest>(
            new() { PrintRateCentsPerCm = printRateCentsPerCm }
        );

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }
}
