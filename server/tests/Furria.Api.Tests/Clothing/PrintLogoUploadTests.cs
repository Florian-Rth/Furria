using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Groups;
using Furria.Api.Tests.Media;
using Furria.Core.Clothing;
using Furria.Core.Media;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;
using static Furria.Api.Tests.Clothing.PrintSteps;

namespace Furria.Api.Tests.Clothing;

public sealed class PrintLogoUploadTests : IClassFixture<ApiTestFixture>
{
    private const int ImageLength = 4096;

    private readonly ApiTestFixture _fixture;

    public PrintLogoUploadTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_LinkTheImageToHerLogo_When_AMemberUploadsIntoHerRasterLogo()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var logoId = await MyLogoAsync(member, "Mein Foto", PrintLogoKind.Raster);

        var imageId = await UploadAsync(member, logoId, ct);

        await ctx
            .Expected.PrintLogo(logoId)
            .ToShowImage(imageId)
            .MediaItem(imageId)
            .ToBeOwnedBy(MediaOwner.PrintLogo(logoId))
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_LinkTheImage_When_TheGroupAdminUploadsIntoHerGroupsRasterLogo()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);
        var admin = await ctx.Identity.ClientForAsync(SecondMember, ct);
        var logoId = await GroupLogoAsync(
            admin,
            ctx.Groups.Groups.IdOf(Guard),
            "Gardefoto",
            PrintLogoKind.Raster
        );

        var imageId = await UploadAsync(admin, logoId, ct);

        await ctx.Expected.PrintLogo(logoId).ToShowImage(imageId).AssertAsync(ct);
    }

    [Fact]
    public async Task Should_RefuseTheUpload_When_TheLogoIsSomeoneElses()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var other = await ctx.Identity.ClientForAsync(SecondMember, ct);
        var logoId = await MyLogoAsync(member, "Mein Foto", PrintLogoKind.Raster);

        var response = await CreateAsync(other, logoId, ct);

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task Should_RefuseTheUpload_When_TheLogoIsAnSvgLogo()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var logoId = await MyLogoAsync(member, "Mein Stern");

        var response = await CreateAsync(member, logoId, ct);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
    }

    [Fact]
    public async Task Should_RefuseTheUpload_When_TheLogoAlreadyHasItsImage()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var logoId = await MyLogoAsync(member, "Mein Foto", PrintLogoKind.Raster);
        var imageId = await UploadAsync(member, logoId, ct);

        var response = await CreateAsync(member, logoId, ct);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        await ctx.Expected.PrintLogo(logoId).ToShowImage(imageId).AssertAsync(ct);
    }

    [Fact]
    public async Task Should_RefuseTheUpload_When_TheLogosGroupIsArchived()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var guardId = ctx.Groups.Groups.IdOf(Guard);
        var logoId = await GroupLogoAsync(warden, guardId, "Gardefoto", PrintLogoKind.Raster);
        var managing = await ctx.Identity.ManagingLoginClientAsync(ct);
        await managing.POSTAsync<ArchiveGroup, ArchiveGroupRequest>(new() { GroupId = guardId });

        var response = await CreateAsync(warden, logoId, ct);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
    }

    [Fact]
    public async Task Should_RefuseTheFile_When_ItIsAHeicPhoto()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var logoId = await MyLogoAsync(member, "Mein Foto", PrintLogoKind.Raster);
        var heic = Heic(ImageLength);
        var upload = await TusUploadSteps.CreatedAsync(
            member,
            TusUploadSteps.PrintLogoOwner(logoId),
            "logo.heic",
            heic.Length,
            ct
        );

        var response = await TusUploadSteps.PatchAsync(member, upload, 0, heic, ct);

        Assert.Equal(HttpStatusCode.UnsupportedMediaType, response.StatusCode);
    }

    private static Task<int> UploadAsync(HttpClient client, int logoId, CancellationToken ct) =>
        TusUploadSteps.UploadAsync(
            client,
            TusUploadSteps.PrintLogoOwner(logoId),
            "logo.jpg",
            MediaSamples.Jpeg(ImageLength),
            ImageLength,
            ct
        );

    private static Task<HttpResponseMessage> CreateAsync(
        HttpClient client,
        int logoId,
        CancellationToken ct
    ) =>
        TusUploadSteps.CreateAsync(
            client,
            TusUploadSteps.PrintLogoOwner(logoId),
            "logo.jpg",
            ImageLength,
            ct
        );

    private static byte[] Heic(int length)
    {
        byte[] head =
        [
            0x00,
            0x00,
            0x00,
            0x18,
            .. "ftypheic"u8,
            0x00,
            0x00,
            0x00,
            0x00,
            .. "mif1heic"u8,
        ];
        var file = new byte[length];
        head.CopyTo(file, 0);
        return file;
    }

    private Task<SeededContext> BuildAsync(CancellationToken ct) =>
        _fixture.BuildAsync(builder => WithGuardAdmin(WardenAndMember(builder)), ct);
}
