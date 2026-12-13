using Furria.Core.LiveDirection;
using Furria.Core.RunningOrders;
using Xunit;

namespace Furria.Api.Tests.LiveDirection;

public sealed class LiveUpcomingOrderTests
{
    private const int Einmarsch = 11;
    private const int Garde = 12;
    private const int Rede = 13;
    private const int Finale = 14;
    private const int Tombola = 15;
    private const int Block = 1;

    [Fact]
    public void Should_RefuseTheOrder_When_AnActComesTwice()
    {
        var problem = LiveUpcomingOrder.ProblemOf([Einmarsch], [Garde, Garde]);

        Assert.Equal(LiveUpcomingProblem.DuplicateAct, problem);
    }

    [Fact]
    public void Should_RefuseTheOrder_When_APlayedActIsAmongTheComingOnes()
    {
        var problem = LiveUpcomingOrder.ProblemOf([Einmarsch, Garde], [Finale, Garde]);

        Assert.Equal(LiveUpcomingProblem.PlayedAct, problem);
    }

    [Fact]
    public void Should_AcceptTheOrder_When_ItOnlyNamesActsStillToCome()
    {
        var problem = LiveUpcomingOrder.ProblemOf([Einmarsch], [Finale, Garde, Tombola]);

        Assert.Null(problem);
    }

    [Fact]
    public void Should_PlaceEveryActAtItsNewPlace_When_TheOrderIsMoved()
    {
        var layout = LiveUpcomingOrder.LayoutOf(
            [Line(Einmarsch, 0), Line(Garde, 1), Line(Finale, 2)],
            [Einmarsch, Finale, Garde]
        );

        Assert.Equal([Line(Einmarsch, 0), Line(Garde, 2), Line(Finale, 1)], layout);
    }

    [Fact]
    public void Should_UnplaceTheActWithoutPinOrBlock_When_ItIsTakenOut()
    {
        var layout = LiveUpcomingOrder.LayoutOf(
            [Line(Einmarsch, 0), Line(Garde, 1, pinned: true), Line(Finale, 2)],
            [Einmarsch, Finale]
        );

        Assert.Equal([Line(Einmarsch, 0), Line(Garde, null), Line(Finale, 1)], layout);
    }

    [Fact]
    public void Should_AddANewLine_When_AnActIsAdded()
    {
        var layout = LiveUpcomingOrder.LayoutOf(
            [Line(Einmarsch, 0), Line(Tombola, null), Line(Finale, 1)],
            [Einmarsch, Rede, Tombola, Finale]
        );

        Assert.Equal(
            [Line(Einmarsch, 0), Line(Tombola, 2), Line(Finale, 3), Line(Rede, 1)],
            layout
        );
    }

    [Fact]
    public void Should_KeepTheBlock_When_ItsActsStillFollowEachOther()
    {
        var layout = LiveUpcomingOrder.LayoutOf(
            [Line(Einmarsch, 0), Line(Garde, 1, block: Block), Line(Rede, 2, block: Block)],
            [Garde, Rede, Einmarsch]
        );

        Assert.Equal(
            [Line(Einmarsch, 2), Line(Garde, 0, block: Block), Line(Rede, 1, block: Block)],
            layout
        );
    }

    [Fact]
    public void Should_DissolveTheBlock_When_AMoveSplitsIt()
    {
        var layout = LiveUpcomingOrder.LayoutOf(
            [Line(Einmarsch, 0), Line(Garde, 1, block: Block), Line(Rede, 2, block: Block)],
            [Garde, Einmarsch, Rede]
        );

        Assert.Equal([Line(Einmarsch, 1), Line(Garde, 0), Line(Rede, 2)], layout);
    }

    [Fact]
    public void Should_DissolveTheBlock_When_OnlyOneOfItsActsStaysPlaced()
    {
        var layout = LiveUpcomingOrder.LayoutOf(
            [Line(Einmarsch, 0), Line(Garde, 1, block: Block), Line(Rede, 2, block: Block)],
            [Einmarsch, Garde]
        );

        Assert.Equal([Line(Einmarsch, 0), Line(Garde, 1), Line(Rede, null)], layout);
    }

    [Fact]
    public void Should_LeaveAShapeThePlannersAccept_When_MovesTakeOutsAndAddsMeet()
    {
        var layout = LiveUpcomingOrder.LayoutOf(
            [
                Line(Einmarsch, 0, pinned: true),
                Line(Garde, 1, block: Block),
                Line(Rede, 2, block: Block),
                Line(Finale, 3, pinned: true),
            ],
            [Einmarsch, Rede, Tombola, Finale]
        );

        Assert.Null(RunningOrderShape.ProblemOf(layout, []));
    }

    private static RunningOrderLineDraft Line(
        int actId,
        int? position,
        bool pinned = false,
        int? block = null
    ) =>
        new()
        {
            Key = LineKey.OfAct(actId),
            Position = position,
            IsPinned = pinned,
            BlockKey = block,
        };
}
