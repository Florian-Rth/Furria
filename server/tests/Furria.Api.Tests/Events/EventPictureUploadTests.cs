using System.Net;
using Furria.Api.Tests.Media;
using Furria.Core.Media;
using Furria.Tests.Common.Fixtures;
using Xunit;

namespace Furria.Api.Tests.Events;

public sealed class EventPictureUploadTests : IClassFixture<ApiTestFixture>
{
    private const int PictureLength = 4096;

    private readonly ApiTestFixture _fixture;

    public EventPictureUploadTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_BecomeTheEventsPicture_When_TheKeeperUploadsOne()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(EventPictureSeeds.GalaWithKeeper(), ct);
        var client = await ctx.Identity.ClientForAsync(EventPictureSeeds.Keeper, ct);
        var eventId = ctx.Club.Events.IdOf(EventPictureSeeds.Gala);

        var pictureId = await EventPictureSteps.UploadAsync(client, eventId, ct);

        await ctx
            .Expected.MediaItem(pictureId)
            .ToBeOwnedBy(MediaOwner.Event(eventId))
            .MediaItem(pictureId)
            .ToAwaitItsRenditions(MediaKind.Photo, "image/jpeg")
            .Event(eventId)
            .ToShowPicture(pictureId)
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_RefuseThePicture_When_TheEventIsADressRehearsal()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(EventPictureSeeds.GalaWithKeeper(), ct);
        var client = await ctx.Identity.ClientForAsync(EventPictureSeeds.Keeper, ct);
        var eventId = ctx.Club.Events.IdOf(EventPictureSeeds.DressRehearsal);

        var response = await TusUploadSteps.CreateAsync(
            client,
            TusUploadSteps.EventOwner(eventId),
            "probe.jpg",
            PictureLength,
            ct
        );

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        await ctx.Expected.Event(eventId).ToShowPicture(null).AssertAsync(ct);
    }

    [Fact]
    public async Task Should_DeleteTheFormerPicture_When_TheEventGetsANewOne()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(EventPictureSeeds.GalaWithKeeper(), ct);
        var client = await ctx.Identity.ClientForAsync(EventPictureSeeds.Keeper, ct);
        var eventId = ctx.Club.Events.IdOf(EventPictureSeeds.Gala);
        var formerId = await EventPictureSteps.UploadAsync(client, eventId, ct);

        var pictureId = await EventPictureSteps.UploadAsync(client, eventId, ct);

        await ctx
            .Expected.Event(eventId)
            .ToShowPicture(pictureId)
            .MediaItem(formerId)
            .ToBeGone()
            .AssertAsync(ct);
    }
}
