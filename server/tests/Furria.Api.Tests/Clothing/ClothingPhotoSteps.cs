using Furria.Api.Tests.Media;
using Furria.Core.Clothing;
using Furria.Tests.Common.Fixtures;

namespace Furria.Api.Tests.Clothing;

internal static class ClothingPhotoSteps
{
    private const int PhotoLength = 4096;

    internal static Task<int> UploadAsync(
        HttpClient client,
        int articleId,
        ClothingPhotoSide side,
        CancellationToken ct
    ) =>
        TusUploadSteps.UploadAsync(
            client,
            OwnerOf(articleId, side),
            "hoodie.jpg",
            MediaSamples.Jpeg(PhotoLength),
            PhotoLength,
            ct
        );

    internal static Task<HttpResponseMessage> CreateAsync(
        HttpClient client,
        int articleId,
        ClothingPhotoSide side,
        CancellationToken ct
    ) =>
        TusUploadSteps.CreateAsync(client, OwnerOf(articleId, side), "hoodie.jpg", PhotoLength, ct);

    internal static async Task<int> RenderedAsync(
        ApiTestFixture fixture,
        HttpClient client,
        int articleId,
        ClothingPhotoSide side,
        CancellationToken ct
    )
    {
        var photoId = await UploadAsync(client, articleId, side, ct);
        await fixture.RenderMediaItemDirectlyAsync(photoId, ct);
        return photoId;
    }

    internal static string OwnerOf(int articleId, ClothingPhotoSide side) =>
        $"clothing-article:{articleId}:{side.ToString().ToLowerInvariant()}";
}
