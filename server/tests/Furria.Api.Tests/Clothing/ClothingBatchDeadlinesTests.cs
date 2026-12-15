using System.Text.Json;
using Furria.Core.Clothing;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingBatchSteps;
using static Furria.Api.Tests.Clothing.ClothingCast;
using static Furria.Api.Tests.Push.SubscribedDevices;

namespace Furria.Api.Tests.Clothing;

public sealed class ClothingBatchDeadlinesTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public ClothingBatchDeadlinesTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_TellTheWardenOnce_When_TheBatchReachesItsDeadline()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var deadline = now.AddHours(1);
        var ctx = await _fixture.BuildAsync(
            builder =>
                HoodieBatchWithTwoLines(builder, now, deadline)
                    .Clothing(clothing =>
                        clothing.AddClothingBatchStockQuantity(Batch, HoodieRedM, 3)
                    ),
            ct
        );
        var wardensPhone = await SubscribedDeviceAsync(ctx, Warden, "batch-deadline-greta", ct);
        var membersPhone = await SubscribedDeviceAsync(ctx, Member, "batch-deadline-mira", ct);
        var batchId = ctx.Clothing.Batches.IdOf(Batch);

        await PushAtAsync(deadline.AddSeconds(-1), ct);
        await PushAtAsync(deadline, ct);
        await PushAtAsync(deadline.AddMinutes(5), ct);

        await _fixture.PushesDrainedAsync(ct);
        var push = Assert.Single(PushesAt(_fixture, wardensPhone));
        Assert.Equal(
            (
                "Bestellschluss erreicht",
                $"{BatchTitle} · 5 Teile",
                $"/manage/clothing/batches/{batchId}"
            ),
            (TextOf(push, "title"), TextOf(push, "body"), UrlOf(push))
        );
        Assert.Empty(PushesAt(_fixture, membersPhone));
        await ctx.Expected.ClothingBatch(batchId).ToHaveDeadlinePushedAt(deadline).AssertAsync(ct);
    }

    [Fact]
    public async Task Should_StayQuiet_When_TheBatchWasCancelledBeforeItsDeadline()
    {
        var ct = TestContext.Current.CancellationToken;
        var now = _fixture.TimeProvider.GetUtcNow();
        var ctx = await _fixture.BuildAsync(
            builder => HoodieBatchWithTwoLines(builder, now, now, ClothingBatchState.Cancelled),
            ct
        );
        var wardensPhone = await SubscribedDeviceAsync(ctx, Warden, "batch-cancelled", ct);

        await PushAtAsync(now.AddMinutes(1), ct);

        await _fixture.PushesDrainedAsync(ct);
        Assert.Empty(PushesAt(_fixture, wardensPhone));
    }

    private static string TextOf(JsonElement push, string field) =>
        push.GetProperty(field).GetString() ?? "";

    private Task PushAtAsync(DateTimeOffset instant, CancellationToken ct) =>
        _fixture.AtInstantAsync(instant, () => _fixture.PushClothingBatchDeadlinesAsync(ct));
}
