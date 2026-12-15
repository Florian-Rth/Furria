using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;
using static Furria.Api.Tests.Clothing.DesignSteps;
using static Furria.Api.Tests.Clothing.PrintSteps;

namespace Furria.Api.Tests.Clothing;

public sealed class UndoClothingOrderLinePlotStartedTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public UndoClothingOrderLinePlotStartedTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_LetTheMemberCancelAgain_When_TheWardenUndoesThePlotStart()
    {
        var ct = TestContext.Current.CancellationToken;
        var (ctx, shirt) = await BuildAsync(ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var orderId = await OrderDesignAsync(member, shirt, NameOnTheBack(shirt));
        var lineId = Assert.Single(await MyLinesAsync(member, orderId)).ClothingOrderLineId;
        await PlotStartedAsync(warden, lineId);
        Assert.False(Assert.Single(await MyLinesAsync(member, orderId)).IsCancellableByMember);

        var response = await UndoAsync(warden, lineId);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        Assert.True(Assert.Single(await MyLinesAsync(member, orderId)).IsCancellableByMember);
        Assert.Null(Assert.Single(await ManagedLinesAsync(warden, orderId)).PlotStartedAt);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_ThePieceIsAlreadyPrinted()
    {
        var ct = TestContext.Current.CancellationToken;
        var (ctx, shirt) = await BuildAsync(ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var orderId = await OrderDesignAsync(member, shirt, NameOnTheBack(shirt));
        var lineId = Assert.Single(await MyLinesAsync(member, orderId)).ClothingOrderLineId;
        await PrintedAsync(warden, lineId);

        var response = await UndoAsync(warden, lineId);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_ThePieceIsNotPersonalised()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var ctx = await _fixture.BuildAsync(
            builder =>
                WardenMemberAndShirt(builder)
                    .Clothing(clothing =>
                        clothing
                            .AddClothingReceipt(ShirtM, 1)
                            .AddClothingOrder("plain", Member, now.AddDays(-1))
                            .AddClothingOrderLine("plain-line", "plain", ShirtM)
                    ),
            ct
        );
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);

        var response = await UndoAsync(warden, ctx.Clothing.Lines.IdOf("plain-line"));

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
    }

    private static Task<HttpResponseMessage> UndoAsync(HttpClient warden, int lineId) =>
        warden.DELETEAsync<
            UndoClothingOrderLinePlotStarted,
            UndoClothingOrderLinePlotStartedRequest
        >(new() { ClothingOrderLineId = lineId });

    private async Task<(SeededContext, ShirtSetup)> BuildAsync(CancellationToken ct)
    {
        var ctx = await _fixture.BuildAsync(
            builder =>
                WardenMemberAndShirt(builder)
                    .Clothing(clothing => clothing.AddClothingReceipt(ShirtM, 1)),
            ct
        );
        return (ctx, await PersonalisableShirtAsync(ctx, ct));
    }
}
