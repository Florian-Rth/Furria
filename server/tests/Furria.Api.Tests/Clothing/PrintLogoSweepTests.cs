using Furria.Core.Clothing;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;
using static Furria.Api.Tests.Clothing.PrintSteps;

namespace Furria.Api.Tests.Clothing;

public sealed class PrintLogoSweepTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public PrintLogoSweepTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_RemoveOnlyPhotoLogosLeftWithoutImageForMoreThanADay_When_TheSweepRuns()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var abandoned = await MyLogoAsync(member, "Altes Foto", PrintLogoKind.Raster);
        var vector = await MyLogoAsync(member, "Stern");
        var started = _fixture.TimeProvider.GetUtcNow();
        try
        {
            _fixture.TimeProvider.SetUtcNow(started.AddMinutes(2));
            var fresh = await MyLogoAsync(member, "Neues Foto", PrintLogoKind.Raster);
            _fixture.TimeProvider.SetUtcNow(started.AddDays(1).AddMinutes(1));

            await _fixture.SweepPrintLogosAsync(ct);

            await ctx
                .Expected.PrintLogo(abandoned)
                .ToNotExist()
                .PrintLogo(vector)
                .ToBeShown()
                .PrintLogo(fresh)
                .ToBeShown()
                .AssertAsync(ct);
        }
        finally
        {
            _fixture.TimeProvider.SetUtcNow(started);
        }
    }
}
