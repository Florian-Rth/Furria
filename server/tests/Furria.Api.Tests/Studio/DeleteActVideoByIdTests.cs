using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Acts;
using Furria.Tests.Common;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.RunningOrders.RunningOrderSeeds;
using static Furria.Api.Tests.Studio.StudioSeeds;
using static Furria.Api.Tests.Studio.StudioSteps;

namespace Furria.Api.Tests.Studio;

[SeedsAliases]
public sealed class DeleteActVideoByIdTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public DeleteActVideoByIdTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_DeleteTheFile_When_AnEditorRemovesTheVideo()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(GardeWithDancers(_fixture.Today), ct);
        var actId = await GardetanzAsync(ctx, ct);
        var admin = await ctx.Identity.ClientForAsync(GardeAdmin, ct);
        var mediaItemId = await UploadVideoAsync(admin, actId, ct);
        await _fixture.RenderSongDirectlyAsync(mediaItemId, 70, ct);
        var videoId = await AddVideoAsync(admin, actId, mediaItemId);

        var response = await DeleteAsync(admin, actId, videoId);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        Assert.Empty((await StudioOfAsync(admin, actId)).Studio!.Videos);
        Assert.False(await _fixture.MediaItemExistsAsync(mediaItemId, ct));
    }

    private static Task<HttpResponseMessage> DeleteAsync(
        HttpClient client,
        int actId,
        int videoId
    ) =>
        client.DELETEAsync<DeleteActVideoById, DeleteActVideoByIdRequest>(
            new() { ActId = actId, VideoId = videoId }
        );
}
