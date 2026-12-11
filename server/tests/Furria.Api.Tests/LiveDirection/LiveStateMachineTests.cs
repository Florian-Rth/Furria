using Furria.Core.LiveDirection;
using Xunit;

namespace Furria.Api.Tests.LiveDirection;

public sealed class LiveStateMachineTests
{
    private const int Einmarsch = 11;
    private const int Garde = 12;
    private const int Finale = 13;

    private static readonly IReadOnlyList<int> Order = [Einmarsch, Garde, Finale];

    private static readonly LiveState BeforeFirst = LiveState.Started;

    [Fact]
    public void Should_PutTheFirstActOnStage_When_WeiterIsPressedBeforeTheFirst()
    {
        var transition = LiveStateMachine.Next(BeforeFirst, Order);

        Assert.Equal(LiveTransition.MovedTo(OnStage(Einmarsch)), transition);
    }

    [Fact]
    public void Should_PutTheFollowingActOnStage_When_WeiterIsPressedDuringAnAct()
    {
        var transition = LiveStateMachine.Next(OnStage(Einmarsch), Order);

        Assert.Equal(LiveTransition.MovedTo(OnStage(Garde)), transition);
    }

    [Fact]
    public void Should_FinishTheEvening_When_WeiterIsPressedDuringTheLastAct()
    {
        var transition = LiveStateMachine.Next(OnStage(Finale), Order);

        Assert.Equal(
            LiveTransition.MovedTo(new LiveState(LiveEveningPhase.Finished, Finale)),
            transition
        );
    }

    [Theory]
    [InlineData(LiveEveningPhase.Finished, Finale)]
    [InlineData(LiveEveningPhase.EndedEarly, Garde)]
    public void Should_LeaveTheEveningAlone_When_WeiterIsPressedAfterTheEnd(
        LiveEveningPhase phase,
        int stageActId
    )
    {
        var ended = new LiveState(phase, stageActId);

        Assert.Equal(LiveTransition.Unchanged(ended), LiveStateMachine.Next(ended, Order));
    }

    [Fact]
    public void Should_LeaveTheEveningAlone_When_WeiterIsPressedWithAnEmptyOrder()
    {
        Assert.Equal(LiveTransition.Unchanged(BeforeFirst), LiveStateMachine.Next(BeforeFirst, []));
    }

    [Fact]
    public void Should_TakeLiveStartenBack_When_ZurueckIsPressedBeforeTheFirst()
    {
        var transition = LiveStateMachine.Back(BeforeFirst, Order);

        Assert.Equal(LiveTransitionKind.Withdrawn, transition.Kind);
    }

    [Fact]
    public void Should_ReturnToAlsErstes_When_ZurueckIsPressedDuringTheFirstAct()
    {
        var transition = LiveStateMachine.Back(OnStage(Einmarsch), Order);

        Assert.Equal(LiveTransition.MovedTo(BeforeFirst), transition);
    }

    [Fact]
    public void Should_PutThePreviousActBackOnStage_When_ZurueckIsPressedDuringAnAct()
    {
        var transition = LiveStateMachine.Back(OnStage(Finale), Order);

        Assert.Equal(LiveTransition.MovedTo(OnStage(Garde)), transition);
    }

    [Theory]
    [InlineData(LiveEveningPhase.Finished, Finale)]
    [InlineData(LiveEveningPhase.EndedEarly, Garde)]
    public void Should_ReopenWithTheActThatWasOnStage_When_ZurueckIsPressedAfterTheEnd(
        LiveEveningPhase phase,
        int stageActId
    )
    {
        var transition = LiveStateMachine.Back(new LiveState(phase, stageActId), Order);

        Assert.Equal(LiveTransition.MovedTo(OnStage(stageActId)), transition);
    }

    [Fact]
    public void Should_ReopenBeforeTheFirst_When_ZurueckIsPressedAfterEndingBeforeTheFirst()
    {
        var endedBeforeFirst = new LiveState(LiveEveningPhase.EndedEarly, null);

        var transition = LiveStateMachine.Back(endedBeforeFirst, Order);

        Assert.Equal(LiveTransition.MovedTo(BeforeFirst), transition);
    }

    [Theory]
    [InlineData(null)]
    [InlineData(Garde)]
    public void Should_EndEarlyKeepingTheStageAct_When_LiveBeendenIsPressed(int? stageActId)
    {
        var live = stageActId is null ? BeforeFirst : OnStage(stageActId.Value);

        var transition = LiveStateMachine.End(live);

        Assert.Equal(
            LiveTransition.MovedTo(new LiveState(LiveEveningPhase.EndedEarly, stageActId)),
            transition
        );
    }

    [Fact]
    public void Should_LeaveTheEveningAlone_When_LiveBeendenIsPressedAfterTheEnd()
    {
        var finished = new LiveState(LiveEveningPhase.Finished, Finale);

        Assert.Equal(LiveTransition.Unchanged(finished), LiveStateMachine.End(finished));
    }

    [Fact]
    public void Should_MarkTheFirstActNext_When_NothingIsOnStageYet()
    {
        Assert.Equal(
            [
                new LiveLine(Einmarsch, LiveLineState.Next),
                new LiveLine(Garde, LiveLineState.Coming),
                new LiveLine(Finale, LiveLineState.Coming),
            ],
            LiveStateMachine.LinesOf(BeforeFirst, Order)
        );
    }

    [Fact]
    public void Should_TickTheActsBeforeTheStageAct_When_AnActIsOnStage()
    {
        Assert.Equal(
            [
                new LiveLine(Einmarsch, LiveLineState.Done),
                new LiveLine(Garde, LiveLineState.OnStage),
                new LiveLine(Finale, LiveLineState.Next),
            ],
            LiveStateMachine.LinesOf(OnStage(Garde), Order)
        );
    }

    [Fact]
    public void Should_TickEveryAct_When_TheEveningIsFinished()
    {
        Assert.All(
            LiveStateMachine.LinesOf(new LiveState(LiveEveningPhase.Finished, Finale), Order),
            line => Assert.Equal(LiveLineState.Done, line.State)
        );
    }

    [Fact]
    public void Should_LeaveTheUnplayedActsUnmarked_When_TheEveningEndedEarly()
    {
        Assert.Equal(
            [
                new LiveLine(Einmarsch, LiveLineState.Done),
                new LiveLine(Garde, LiveLineState.Done),
                new LiveLine(Finale, LiveLineState.Coming),
            ],
            LiveStateMachine.LinesOf(new LiveState(LiveEveningPhase.EndedEarly, Garde), Order)
        );
    }

    [Theory]
    [InlineData(null, new int[0])]
    [InlineData(Garde, new[] { Einmarsch, Garde })]
    public void Should_FixTheDoneAndOnStageActs_When_TheEveningIsLive(int? stageActId, int[] played)
    {
        var live = stageActId is null ? BeforeFirst : OnStage(stageActId.Value);

        Assert.Equal(played, LiveStateMachine.PlayedOf(live, Order));
    }

    private static LiveState OnStage(int actId) => new(LiveEveningPhase.OnStage, actId);
}
