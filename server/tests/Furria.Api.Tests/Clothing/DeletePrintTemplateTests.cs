using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;
using static Furria.Api.Tests.Clothing.PrintSteps;

namespace Furria.Api.Tests.Clothing;

public sealed class DeletePrintTemplateTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public DeletePrintTemplateTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_DeleteTheTemplateWithItsSlots_When_TheWardenRemovesIt()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(builder => WardenAndMember(builder), ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var gold = await FoilAsync(warden, "Gold");
        var templateId = await TemplateAsync(
            warden,
            "Trikot",
            [LogoSlot(PrintPlacement.BreastLeft, gold), TextSlot(PrintPlacement.BackTop, gold)]
        );

        var response = await warden.DELETEAsync<DeletePrintTemplate, DeletePrintTemplateRequest>(
            new() { PrintTemplateId = templateId }
        );

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx.Expected.PrintTemplate(templateId).ToNotExist().AssertAsync(ct);
    }
}
