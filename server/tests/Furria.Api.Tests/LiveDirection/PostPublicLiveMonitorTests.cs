using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.LiveDirection.LiveDirectionSteps;

namespace Furria.Api.Tests.LiveDirection;

public sealed class PostPublicLiveMonitorTests : IClassFixture<ApiTestFixture>
{
    private static readonly TimeSpan CodeValidity = TimeSpan.FromMinutes(10);

    private readonly ApiTestFixture _fixture;

    public PostPublicLiveMonitorTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_HandOutASixCharacterCodeForTenMinutes_When_AScreenAsksToPair()
    {
        var ct = TestContext.Current.CancellationToken;
        await _fixture.BuildAsync(ct);

        var pairing = await MonitorPairingAsync(_fixture.CreateClient());

        Assert.Matches("^[2-9A-HJKMNP-Z]{6}$", pairing.Code);
        Assert.NotEmpty(pairing.Key);
        Assert.Equal(_fixture.TimeProvider.GetUtcNow() + CodeValidity, pairing.CodeExpiresAt);
    }

    [Fact]
    public async Task Should_SweepLapsedCodes_When_AnotherScreenAsksToPair()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(ct);
        await MonitorPairingAsync(_fixture.CreateClient());

        await _fixture.AtLaterTimeAsync(
            CodeValidity,
            () => MonitorPairingAsync(_fixture.CreateClient())
        );

        await ctx.Expected.LiveMonitors().ToHaveCount(1).AssertAsync(ct);
    }
}
