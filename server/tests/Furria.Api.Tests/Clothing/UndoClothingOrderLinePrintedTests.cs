using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Core.Clothing;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;
using static Furria.Api.Tests.Clothing.DesignSteps;
using static Furria.Api.Tests.Clothing.PrintSteps;
using static Furria.Api.Tests.Push.SubscribedDevices;

namespace Furria.Api.Tests.Clothing;

public sealed class UndoClothingOrderLinePrintedTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public UndoClothingOrderLinePrintedTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_TakeThePieceOutOfReadyWithoutAPush_When_TheWardenUndoesPrinted()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);
        var shirt = await PersonalisableShirtAsync(ctx, ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var orderId = await OrderDesignAsync(member, shirt, NameOnTheBack(shirt));
        var lineId = Assert.Single(await MyLinesAsync(member, orderId)).ClothingOrderLineId;
        Assert.Equal(HttpStatusCode.NoContent, (await PrintedAsync(warden, lineId)).StatusCode);
        await _fixture.PushesDrainedAsync(ct);
        var membersPhone = await SubscribedDeviceAsync(ctx, Member, "clothing-unprinted-mira", ct);

        var response = await UndoAsync(warden, lineId);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await ctx
            .Expected.ClothingOrderLine(lineId)
            .ToBe(ClothingSupply.Stock, true, ClothingOrderLineState.Open, null)
            .AssertAsync(ct);
        var line = Assert.Single(await MyLinesAsync(member, orderId));
        Assert.False(line.IsReady);
        Assert.Null(line.ReadyAt);
        await _fixture.PushesDrainedAsync(ct);
        Assert.Empty(PushesAt(_fixture, membersPhone));
    }

    [Fact]
    public async Task Should_LeaveThePlotStarted_When_TheWardenUndoesPrinted()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);
        var shirt = await PersonalisableShirtAsync(ctx, ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var orderId = await OrderDesignAsync(member, shirt, NameOnTheBack(shirt));
        var lineId = Assert.Single(await MyLinesAsync(member, orderId)).ClothingOrderLineId;
        await PrintedAsync(warden, lineId);

        await UndoAsync(warden, lineId);

        var line = Assert.Single(await ManagedLinesAsync(warden, orderId));
        Assert.Equal((true, false), (line.PlotStartedAt is not null, line.PrintedAt is not null));
    }

    [Fact]
    public async Task Should_ReturnConflict_When_ThePieceIsHandedOut()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);
        var shirt = await PersonalisableShirtAsync(ctx, ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var orderId = await OrderDesignAsync(member, shirt, NameOnTheBack(shirt));
        var lineId = Assert.Single(await MyLinesAsync(member, orderId)).ClothingOrderLineId;
        await PrintedAsync(warden, lineId);
        await HandOutAsync(warden, orderId, lineId);

        var response = await UndoAsync(warden, lineId);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
    }

    private static Task<HttpResponseMessage> UndoAsync(HttpClient warden, int lineId) =>
        warden.DELETEAsync<UndoClothingOrderLinePrinted, UndoClothingOrderLinePrintedRequest>(
            new() { ClothingOrderLineId = lineId }
        );

    private Task<SeededContext> BuildAsync(CancellationToken ct) =>
        _fixture.BuildAsync(
            builder =>
                WardenMemberAndShirt(builder)
                    .Clothing(clothing => clothing.AddClothingReceipt(ShirtM, 2)),
            ct
        );
}
