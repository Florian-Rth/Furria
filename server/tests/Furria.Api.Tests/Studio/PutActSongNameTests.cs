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
public sealed class PutActSongNameTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public PutActSongNameTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_KeepTheNameThroughASplit_When_TheEditorRenamedTheSong()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(GardeWithDancers(_fixture.Today), ct);
        var actId = await GardetanzAsync(ctx, ct);
        var admin = await ctx.Identity.ClientForAsync(GardeAdmin, ct);
        var march = await UploadSongAsync(admin, actId, ct);
        await _fixture.RenderSongDirectlyAsync(march, 180, ct);
        var songId = await AddSongAsync(admin, actId, march);

        var response = await RenameSongAsync(admin, actId, songId, "  Einmarsch ");
        await SplitSongAsync(admin, actId, songId, 60);

        response.EnsureSuccessStatusCode();
        var songs = (await StudioOfAsync(admin, actId)).Studio!.Songs;
        Assert.Equal(["Einmarsch", "Einmarsch"], songs.Select(song => song.Name));
    }

    [Fact]
    public async Task Should_FallBackToTheFileName_When_TheNameIsCleared()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(GardeWithDancers(_fixture.Today), ct);
        var actId = await GardetanzAsync(ctx, ct);
        var admin = await ctx.Identity.ClientForAsync(GardeAdmin, ct);
        var march = await UploadSongAsync(admin, actId, ct);
        await _fixture.RenderSongDirectlyAsync(march, 180, ct);
        var songId = await AddSongAsync(admin, actId, march);
        await RenameSongAsync(admin, actId, songId, "Einmarsch");

        await RenameSongAsync(admin, actId, songId, " ");

        var song = Assert.Single((await StudioOfAsync(admin, actId)).Studio!.Songs);
        Assert.Null(song.Name);
    }

    private static Task<HttpResponseMessage> RenameSongAsync(
        HttpClient client,
        int actId,
        int songId,
        string? name
    ) =>
        client.PUTAsync<PutActSongName, PutActSongNameRequest>(
            new()
            {
                ActId = actId,
                SongId = songId,
                Name = name,
            }
        );
}
