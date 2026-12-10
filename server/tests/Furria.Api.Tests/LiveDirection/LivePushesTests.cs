using Furria.Core.LiveDirection;
using Xunit;

namespace Furria.Api.Tests.LiveDirection;

public sealed class LivePushesTests
{
    private const int Einmarsch = 11;
    private const int Garde = 12;
    private const int Finale = 13;
    private const int Gast = 14;

    private static readonly IReadOnlyList<int> Order = [Einmarsch, Garde, Finale];

    [Fact]
    public void Should_CallTheFirstAct_When_TheEveningHasJustStarted()
    {
        Assert.Equal(Einmarsch, LivePushes.CalledActOf(LiveState.Started, Order));
    }

    [Fact]
    public void Should_CallTheFollowingAct_When_AnActIsOnStage()
    {
        var state = new LiveState(LiveEveningPhase.OnStage, Einmarsch);

        Assert.Equal(Garde, LivePushes.CalledActOf(state, Order));
    }

    [Fact]
    public void Should_CallNobody_When_TheLastActIsOnStage()
    {
        var state = new LiveState(LiveEveningPhase.OnStage, Finale);

        Assert.Null(LivePushes.CalledActOf(state, Order));
    }

    [Fact]
    public void Should_CallNobody_When_TheEveningHasEnded()
    {
        var state = new LiveState(LiveEveningPhase.EndedEarly, Einmarsch);

        Assert.Null(LivePushes.CalledActOf(state, Order));
    }

    [Fact]
    public void Should_NameEveryActWhoseNumberChanged_When_TwoActsSwapPlaces()
    {
        var changes = LivePushes.NumberChangesOf(Order, [Einmarsch, Finale, Garde]);

        Assert.Equal([new LiveNumberChange(Garde, 2), new LiveNumberChange(Finale, 3)], changes);
    }

    [Fact]
    public void Should_NameTheRemovedActAndThoseMovingUp_When_AnActIsTakenOut()
    {
        var changes = LivePushes.NumberChangesOf(Order, [Einmarsch, Finale]);

        Assert.Equal([new LiveNumberChange(Garde, 2), new LiveNumberChange(Finale, 3)], changes);
    }

    [Fact]
    public void Should_NameTheAddedActWithoutANumberBefore_When_AnActIsAdded()
    {
        var changes = LivePushes.NumberChangesOf(Order, [Einmarsch, Garde, Finale, Gast]);

        Assert.Equal([new LiveNumberChange(Gast, null)], changes);
    }
}
