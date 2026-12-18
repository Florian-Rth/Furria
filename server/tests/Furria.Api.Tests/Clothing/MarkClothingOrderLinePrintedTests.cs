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

public sealed class MarkClothingOrderLinePrintedTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public MarkClothingOrderLinePrintedTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_MakeThePieceReadyAndTellTheMember_When_TheWardenMarksItPrinted()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(unitsOnShelf: 1, ct);
        var shirt = await PersonalisableShirtAsync(ctx, ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var membersPhone = await SubscribedDeviceAsync(ctx, Member, "clothing-printed-mira", ct);
        var orderId = await OrderDesignAsync(member, shirt, NameOnTheBack(shirt));
        var lineId = Assert.Single(await MyLinesAsync(member, orderId)).ClothingOrderLineId;

        var response = await PrintedAsync(warden, lineId);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        var now = _fixture.TimeProvider.GetUtcNow();
        await ctx
            .Expected.ClothingOrderLine(lineId)
            .ToBe(ClothingSupply.Stock, true, ClothingOrderLineState.Open, now)
            .AssertAsync(ct);
        Assert.True(Assert.Single(await MyLinesAsync(member, orderId)).IsReady);
        await _fixture.PushesDrainedAsync(ct);
        var push = Assert.Single(PushesAt(_fixture, membersPhone));
        Assert.Equal($"/clothing/orders/{orderId}", UrlOf(push));
    }

    [Fact]
    public async Task Should_NotTellTheMemberAgain_When_TheWardenMarksItPrintedAfterAnUndo()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(unitsOnShelf: 1, ct);
        var shirt = await PersonalisableShirtAsync(ctx, ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var orderId = await OrderDesignAsync(member, shirt, NameOnTheBack(shirt));
        var lineId = Assert.Single(await MyLinesAsync(member, orderId)).ClothingOrderLineId;
        await PrintedAsync(warden, lineId);
        await warden.DELETEAsync<UndoClothingOrderLinePrinted, UndoClothingOrderLinePrintedRequest>(
            new() { ClothingOrderLineId = lineId }
        );
        await _fixture.PushesDrainedAsync(ct);
        var membersPhone = await SubscribedDeviceAsync(ctx, Member, "clothing-reprinted-mira", ct);

        var response = await PrintedAsync(warden, lineId);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        Assert.True(Assert.Single(await MyLinesAsync(member, orderId)).IsReady);
        await _fixture.PushesDrainedAsync(ct);
        Assert.Empty(PushesAt(_fixture, membersPhone));
    }

    [Fact]
    public async Task Should_ReturnConflict_When_ThePieceHasNotArrivedYet()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(unitsOnShelf: 0, ct);
        var shirt = await PersonalisableShirtAsync(ctx, ct);
        var warden = await ctx.Identity.ClientForAsync(Warden, ct);
        var member = await ctx.Identity.ClientForAsync(Member, ct);
        var orderId = await OrderDesignAsync(member, shirt, NameOnTheBack(shirt));
        var lineId = Assert.Single(await MyLinesAsync(member, orderId)).ClothingOrderLineId;

        var response = await PrintedAsync(warden, lineId);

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

        var response = await PrintedAsync(warden, ctx.Clothing.Lines.IdOf("plain-line"));

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
    }

    private Task<SeededContext> BuildAsync(int unitsOnShelf, CancellationToken ct) =>
        _fixture.BuildAsync(
            builder =>
                WardenMemberAndShirt(builder)
                    .Clothing(clothing =>
                    {
                        if (unitsOnShelf > 0)
                            clothing.AddClothingReceipt(ShirtM, unitsOnShelf);
                    }),
            ct
        );
}
