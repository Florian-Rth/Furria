using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;
using static Furria.Api.Tests.Clothing.PrintSteps;

namespace Furria.Api.Tests.Clothing;

public sealed class PostGroupPrintLogoTests : IClassFixture<ApiTestFixture>
{
    private const string Archived = "archiviert";

    private readonly ApiTestFixture _fixture;

    public PostGroupPrintLogoTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_KeepTheSanitisedSvg_When_TheGroupAdminUploadsALogoWithScriptAndForeignLinks()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);
        var admin = await ctx.Identity.ClientForAsync(SecondMember, ct);
        var guardId = ctx.Groups.Groups.IdOf(Guard);

        var (response, result) = await PostAsync(admin, guardId, PrintLogoKind.Vector, HostileSvg);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        await ctx
            .Expected.PrintLogo(result.PrintLogoId)
            .ToBeKeptAs(
                "Gardewappen",
                PrintLogoKind.Vector,
                guardId,
                null,
                ctx.Identity.People.IdOf(SecondMember)
            )
            .PrintLogo(result.PrintLogoId)
            .ToCarrySvgWithout("<script", "evil.example", "onclick")
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_KeepARasterLogoAwaitingItsImage_When_TheWardenAddsOneForAnyGroup()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var councilId = ctx.Groups.Groups.IdOf(Council);

        var (response, result) = await PostAsync(warden, councilId, PrintLogoKind.Raster, null);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        await ctx
            .Expected.PrintLogo(result.PrintLogoId)
            .ToBeKeptAs(
                "Gardewappen",
                PrintLogoKind.Raster,
                councilId,
                null,
                ctx.Identity.People.IdOf(Warden)
            )
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnForbidden_When_TheCallerIsNeitherWardenNorAdminOfTheGroup()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);
        var admin = await ctx.Identity.ClientForAsync(SecondMember, ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);

        var (adminResponse, _) = await PostAsync(
            admin,
            ctx.Groups.Groups.IdOf(Council),
            PrintLogoKind.Vector,
            CleanSvg
        );
        var (memberResponse, _) = await PostAsync(
            member,
            ctx.Groups.Groups.IdOf(Guard),
            PrintLogoKind.Vector,
            CleanSvg
        );

        Assert.Equal(HttpStatusCode.Forbidden, adminResponse.StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, memberResponse.StatusCode);
    }

    [Theory]
    [InlineData(SvgWithoutViewBox)]
    [InlineData("<html><body>kein svg</body></html>")]
    [InlineData("<svg viewBox=\"0 0 10\"")]
    public async Task Should_ReturnUnprocessableEntity_When_TheSvgIsUnusable(string svgMarkup)
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);

        var (response, _) = await PostAsync(
            warden,
            ctx.Groups.Groups.IdOf(Guard),
            PrintLogoKind.Vector,
            svgMarkup
        );

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnBadRequest_When_AnSvgLogoBringsNoSvg()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);

        var (response, _) = await PostAsync(
            warden,
            ctx.Groups.Groups.IdOf(Guard),
            PrintLogoKind.Vector,
            null
        );

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_TheGroupIsArchived()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder =>
                WardenAndMember(builder)
                    .Groups(groups =>
                        groups.AddGroup(Archived, "Alte Garde", archivedOn: _fixture.Today)
                    ),
            ct
        );
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);

        var (response, _) = await PostAsync(
            warden,
            ctx.Groups.Groups.IdOf(Archived),
            PrintLogoKind.Vector,
            CleanSvg
        );

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
    }

    private static Task<TestResult<PostGroupPrintLogoResponse>> PostAsync(
        HttpClient client,
        int groupId,
        PrintLogoKind kind,
        string? svgMarkup
    ) =>
        client.POSTAsync<PostGroupPrintLogo, PostGroupPrintLogoRequest, PostGroupPrintLogoResponse>(
            new()
            {
                GroupId = groupId,
                Name = "Gardewappen",
                Kind = kind,
                SvgMarkup = svgMarkup,
            }
        );

    private Task<SeededContext> BuildAsync(CancellationToken ct) =>
        _fixture.BuildAsync(builder => WithGuardAdmin(WardenAndMember(builder)), ct);
}
