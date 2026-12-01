using System.Net;
using Furria.Tests.Common;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.RunningOrders.RunningOrderSeeds;
using static Furria.Api.Tests.Studio.StudioSeeds;
using static Furria.Api.Tests.Studio.StudioSteps;

namespace Furria.Api.Tests.Studio;

[SeedsAliases]
public sealed class PostActVideoPreferenceTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public PostActVideoPreferenceTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_PutTheVideoOnTopFromNowOn_When_AnEditorTakesItForItsSteps()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(GardeWithDancers(_fixture.Today), ct);
        var actId = await GardetanzAsync(ctx, ct);
        var admin = await ctx.Identity.ClientForAsync(GardeAdmin, ct);
        var videoId = await VideoOfAsync(_fixture, admin, actId, 70, ct);
        var takenAt = _fixture.TimeProvider.GetUtcNow().AddMinutes(5);

        HttpResponseMessage? response = null;
        await _fixture.AtInstantAsync(
            takenAt,
            async () => response = await PreferVideoAsync(admin, actId, videoId)
        );

        Assert.Equal(HttpStatusCode.NoContent, response?.StatusCode);
        Assert.Equal(takenAt, (await VideoInStudioAsync(admin, actId, videoId)).PreferredAt);
    }

    [Fact]
    public async Task Should_RefuseTheVideo_When_ItBelongsToAnotherAct()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(GardeWithDancers(_fixture.Today), ct);
        var actId = await GardetanzAsync(ctx, ct);
        var otherActId = await GardetanzAsync(ctx, ct, "Showtanz");
        var admin = await ctx.Identity.ClientForAsync(GardeAdmin, ct);
        var otherVideoId = await VideoOfAsync(_fixture, admin, otherActId, 70, ct);

        var response = await PreferVideoAsync(admin, actId, otherVideoId);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.Null((await VideoInStudioAsync(admin, otherActId, otherVideoId)).PreferredAt);
    }
}
