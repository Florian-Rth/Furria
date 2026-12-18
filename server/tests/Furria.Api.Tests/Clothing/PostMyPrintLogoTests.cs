using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;
using static Furria.Api.Tests.Clothing.PrintSteps;

namespace Furria.Api.Tests.Clothing;

public sealed class PostMyPrintLogoTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public PostMyPrintLogoTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_KeepHerSanitisedSvg_When_AMemberUploadsHerOwnLogo()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var memberId = ctx.Identity.People.IdOf(Member);

        var (response, result) = await PostAsync(member, PrintLogoKind.Vector, HostileSvg);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        await ctx
            .Expected.PrintLogo(result.PrintLogoId)
            .ToBeKeptAs("Mein Stern", PrintLogoKind.Vector, null, memberId, memberId)
            .PrintLogo(result.PrintLogoId)
            .ToCarrySvgWithout("<script", "evil.example", "onclick")
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnUnprocessableEntity_When_TheSvgIsLargerThanTheCap()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var padding = new string(' ', PrintLogo.MaxSvgBytes);
        var oversized = CleanSvg.Replace("<path", $"<path{padding}", StringComparison.Ordinal);

        var (response, _) = await PostAsync(member, PrintLogoKind.Vector, oversized);

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_SheAlreadyKeepsAsManyLogosAsAllowed()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        for (var count = 0; count < PrintLogo.MaxLivePerPerson; count++)
            await MyLogoAsync(member, $"Logo {count}");

        var (response, _) = await PostAsync(member, PrintLogoKind.Vector, CleanSvg);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
    }

    [Fact]
    public async Task Should_KeepTheLogo_When_SheHidOneOfHerLogosAtTheCap()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var first = await MyLogoAsync(member, "Logo 0");
        for (var count = 1; count < PrintLogo.MaxLivePerPerson; count++)
            await MyLogoAsync(member, $"Logo {count}");
        await member.DELETEAsync<DeleteMyPrintLogo, DeleteMyPrintLogoRequest>(
            new() { PrintLogoId = first }
        );

        var (response, _) = await PostAsync(member, PrintLogoKind.Vector, CleanSvg);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnBadRequest_When_AnImageLogoBringsAnSvg()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);

        var (response, _) = await PostAsync(member, PrintLogoKind.Raster, CleanSvg);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    private static Task<TestResult<PostMyPrintLogoResponse>> PostAsync(
        HttpClient client,
        PrintLogoKind kind,
        string? svgMarkup
    ) =>
        client.POSTAsync<PostMyPrintLogo, PostMyPrintLogoRequest, PostMyPrintLogoResponse>(
            new()
            {
                Name = "Mein Stern",
                Kind = kind,
                SvgMarkup = svgMarkup,
            }
        );
}
