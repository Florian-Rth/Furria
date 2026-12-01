using Furria.Core.RunningOrders;
using Xunit;
using static Furria.Api.Tests.RunningOrders.RunningOrderPlanningFixtures;

namespace Furria.Api.Tests.RunningOrders;

public sealed class RunningOrderSuggestionTests
{
    private const int Garde = 1;
    private const int Rede = 2;
    private const int Showtanz = 3;
    private const int Buett = 4;
    private const int Finale = 5;

    private static readonly IReadOnlyDictionary<
        string,
        RunningOrderReviewInput
    > SmallEveningsByName = new Dictionary<string, RunningOrderReviewInput>
    {
        ["pinned"] = new()
        {
            Lines =
            [
                Nummer(1, 0, Anna),
                Nummer(2, 1, Anna, Ben),
                Nummer(3, 2, Ben) with
                {
                    IsPinned = true,
                },
                Nummer(4, 3, Carl),
                Nummer(5, 4, Carl, Anna),
                Nummer(6, 5, Dora),
            ],
            Rules = [],
            SpreadKinds = [],
        },
        ["blockAndHalves"] = new()
        {
            Lines =
            [
                Nummer(1, 0, Anna) with
                {
                    BlockKey = 1,
                },
                Nummer(2, 1, Ben) with
                {
                    BlockKey = 1,
                },
                Nummer(3, 2, Ben),
                Nummer(4, 3, Anna),
                Nummer(5, 4, Carl),
                Nummer(6, 5, Carl),
            ],
            Rules =
            [
                Rule(RunningOrderRuleKind.SecondHalf, RuleStrength.Must, 1),
                Rule(RunningOrderRuleKind.FirstHalf, RuleStrength.Prefer, 6),
                Rule(RunningOrderRuleKind.Late, RuleStrength.Must, 5),
            ],
            SpreadKinds = [],
        },
        ["thirdsAndTray"] = new()
        {
            Lines =
            [
                Speech(1, 0, Anna),
                Speech(2, 1, Ben),
                Nummer(3, 2, Ben),
                Nummer(4, 3, Carl),
                Nummer(5, 4),
                Nummer(6, null, Carl),
                Nummer(7, null, Dora),
            ],
            Rules =
            [
                Rule(RunningOrderRuleKind.Early, RuleStrength.Must, 7),
                Rule(RunningOrderRuleKind.Late, RuleStrength.Prefer, 1),
                Rule(RunningOrderRuleKind.Apart, RuleStrength.Must, 3, 4),
                Rule(RunningOrderRuleKind.Before, RuleStrength.Prefer, 5, 2),
                Rule(RunningOrderRuleKind.Last, RuleStrength.Must, 6),
            ],
            SpreadKinds = [],
        },
        ["ruleRich"] = new()
        {
            Lines = RuleRichEvening(),
            Rules = RuleRichRules(),
            SpreadKinds = RuleRichSpreadKinds(),
        },
        ["crowded"] = new()
        {
            Lines =
            [
                Nummer(1, 0, Anna, Ben),
                Nummer(2, 1, Anna),
                Nummer(3, 2, Ben, Carl),
                Nummer(4, 3, Carl),
                Nummer(5, 4, Anna, Dora),
                Nummer(6, 5, Dora) with
                {
                    IsPinned = true,
                },
                Nummer(7, 6, Ben),
                Nummer(8, null, Carl, Dora),
            ],
            Rules = [Rule(RunningOrderRuleKind.Late, RuleStrength.Prefer, 2)],
            SpreadKinds = [],
        },
    };

    public static TheoryData<string> SmallEvenings => [.. SmallEveningsByName.Keys];

    [Fact]
    public void Should_ResolveTheConflict_When_NeighboursShareAPerson()
    {
        var proposal = ProposalFor([
            Nummer(Garde, 0, Anna),
            Nummer(Showtanz, 1, Anna),
            Nummer(Rede, 2),
            Nummer(Buett, 3),
            Nummer(Finale, 4),
        ]);

        Assert.Equal(
            (1, 0, 0),
            (proposal.ConflictsBefore, proposal.ConflictsAfter, proposal.HintsAfter)
        );
        Assert.Equal(0, proposal.CostAfter);
        Assert.True(proposal.Proven);
        Assert.Contains(
            proposal.Moves.SelectMany(move => move.Resolved),
            resolved =>
                resolved.Kind == FindingKind.NoChangeover
                && resolved.Lines.SequenceEqual([Act(Garde), Act(Showtanz)])
        );
        Assert.All(
            proposal.Moves,
            move => Assert.Equal(move.To, proposal.Order.ToList().IndexOf(move.Line))
        );
    }

    [Fact]
    public void Should_NeverMoveAPinnedLine_When_ItSharesAPersonWithItsNeighbour()
    {
        var proposal = ProposalFor([
            Nummer(Garde, 0, Anna) with
            {
                IsPinned = true,
            },
            Nummer(Showtanz, 1, Anna) with
            {
                IsPinned = true,
            },
            Nummer(Rede, 2, Ben),
            Nummer(Buett, 3, Ben),
            Nummer(Finale, 4),
        ]);

        Assert.Equal(1, proposal.ConflictsAfter);
        Assert.Equal([Act(Garde), Act(Showtanz)], proposal.Order.Take(2));
        Assert.DoesNotContain(
            proposal.Moves,
            move => move.Line == Act(Garde) || move.Line == Act(Showtanz)
        );
    }

    [Fact]
    public void Should_KeepABlockContiguous_When_TheBlockIsMoved()
    {
        var proposal = ProposalFor(
            [
                Nummer(Garde, 0, Anna) with
                {
                    BlockKey = 1,
                },
                Nummer(Showtanz, 1) with
                {
                    BlockKey = 1,
                },
                Nummer(Rede, 2, Anna),
                Nummer(Buett, 3),
                Nummer(Finale, 4),
            ],
            [Rule(RunningOrderRuleKind.Last, RuleStrength.Must, Showtanz)]
        );

        Assert.Equal(0, proposal.ConflictsAfter);
        var garde = proposal.Order.ToList().IndexOf(Act(Garde));
        Assert.Equal(Act(Showtanz), proposal.Order[garde + 1]);
    }

    [Fact]
    public void Should_PlanTheWholeEveningWithoutConflicts_When_ItIsMessyAndPartlyUnplaced()
    {
        var proposal = ProposalFor(MessyEvening());

        Assert.Equal(6, proposal.ConflictsBefore);
        Assert.Equal(0, proposal.ConflictsAfter);
        Assert.Equal(12, proposal.Order.Count);
        Assert.Equal(3, proposal.Moves.Count(move => move.From is null));
        Assert.True(proposal.Proven);
    }

    [Fact]
    public void Should_ProposeTheSameOrder_When_TheSameEveningWasDraggedIntoADifferentOrder()
    {
        var evening = MessyEvening();
        var placedCount = evening.Count(line => line.Position is not null);
        var dragged = evening
            .Select(line =>
                line.Position is { } position
                    ? line with
                    {
                        Position = placedCount - 1 - position,
                    }
                    : line
            )
            .Select(line => line.Key == Act(19) ? line with { Position = null } : line)
            .Select(line =>
                line.Key == Act(22) ? line with { Position = placedCount - 1 - 7 } : line
            )
            .ToList();

        var original = ProposalFor(evening);
        var redragged = ProposalFor(dragged);

        Assert.True(original.Proven && redragged.Proven);
        Assert.Equal(original.Order, redragged.Order);
    }

    [Theory]
    [MemberData(nameof(SmallEvenings))]
    public void Should_FindTheCheapestOrderWithTheLowestActIds_When_ComparedWithEveryPermutation(
        string name
    )
    {
        var input = SmallEveningsByName[name];

        var proposal = RunningOrderSuggestion.ProposalFor(input);

        Assert.True(proposal.Proven);
        Assert.Equal(CanonicalCheapestByBruteForce(input), proposal.Order);
        Assert.Equal(
            (proposal.CostAfter, proposal.RoomAfter),
            PrimaryAndRoomOf([
                .. proposal.Steps.Select(step => new StepCost(step.Step, step.After)),
            ])
        );
    }

    [Fact]
    public void Should_GiveMoreTimeToChange_When_TwoOrdersAreOtherwiseEquallyGood()
    {
        var proposal = ProposalFor([
            Nummer(1, 0, Anna),
            Nummer(2, 1),
            Nummer(3, 2),
            Nummer(4, 3, Anna),
            Nummer(5, 4),
            Nummer(6, 5),
            Nummer(7, 6),
        ]);

        Assert.Equal([Act(1), Act(2), Act(3), Act(5), Act(6), Act(7), Act(4)], proposal.Order);
        Assert.Equal((4, 0), (proposal.RoomBefore, proposal.RoomAfter));
        Assert.Equal((0, 0), (proposal.CostBefore, proposal.CostAfter));
        Assert.Contains(
            proposal.Steps,
            step => step is { Step: RunningOrderCostStep.ChangeoverRoom, Before: 4, After: 0 }
        );
        Assert.True(proposal.Proven);
    }

    [Fact]
    public void Should_PutAnotherActBetween_When_TwoActsOfAKeptApartKindFollowEachOther()
    {
        var proposal = ProposalFor(
            [Speech(Rede, 0), Speech(Buett, 1), Nummer(Finale, 2)],
            spreadKinds: [Spread(SpeechKindId, RuleStrength.Must)]
        );

        Assert.Equal((1, 0), (proposal.ConflictsBefore, proposal.ConflictsAfter));
        Assert.Equal([Act(Rede), Act(Finale), Act(Buett)], proposal.Order);
        Assert.True(proposal.Proven);
    }

    [Fact]
    public void Should_OfferToPauseTheKind_When_OnlyActsOfItAreLeftToFollowEachOther()
    {
        var proposal = ProposalFor(
            [Speech(Rede, 0), Speech(Buett, 1)],
            spreadKinds: [Spread(SpeechKindId, RuleStrength.Must)]
        );

        Assert.Equal(1, proposal.ConflictsAfter);
        var hold = Assert.Single(proposal.Holds);
        Assert.Equal(
            (RunningOrderHoldKind.MustSpread, (int?)SpeechKindId, 0),
            (hold.Kind, hold.ActKindId, hold.ConflictsWithout)
        );
        Assert.False(proposal.HoldsUnavoidable);
    }

    [Fact]
    public void Should_NamePinsThatHoldAConflict_When_UnpinningThemWouldResolveIt()
    {
        var proposal = ProposalFor([
            Nummer(Garde, 0, Anna) with
            {
                IsPinned = true,
            },
            Nummer(Rede, 1, Anna) with
            {
                IsPinned = true,
            },
            Nummer(Showtanz, 2),
            Nummer(Buett, 3),
        ]);

        Assert.Equal(1, proposal.ConflictsAfter);
        Assert.Equal(
            [(RunningOrderHoldKind.Pin, Act(Garde), 0), (RunningOrderHoldKind.Pin, Act(Rede), 0)],
            proposal.Holds.Select(hold => (hold.Kind, hold.Line!.Value, hold.ConflictsWithout))
        );
        Assert.False(proposal.HoldsUnavoidable);
    }

    [Fact]
    public void Should_CallTheConflictUnavoidable_When_OnePersonIsInTooManyAuftritte()
    {
        var proposal = ProposalFor([
            Nummer(Garde, 0, Anna),
            Nummer(Buett, 1) with
            {
                IsPinned = true,
            },
            Nummer(Rede, 2, Anna),
            Nummer(Showtanz, 3, Anna),
        ]);

        Assert.Equal(1, proposal.ConflictsAfter);
        Assert.Empty(proposal.Holds);
        Assert.True(proposal.HoldsUnavoidable);
    }

    [Fact]
    public void Should_ReturnTheBestOrderFoundUnproven_When_TheSearchBudgetRunsOut()
    {
        var proposal = RunningOrderSuggestion.ProposalFor(
            new()
            {
                Lines = MessyEvening(),
                Rules = [],
                SpreadKinds = [],
            },
            nodeBudget: 5
        );

        Assert.False(proposal.Proven);
        Assert.Equal(12, proposal.Order.Count);
        Assert.True(proposal.CostAfter < proposal.CostBefore);
    }

    private static RunningOrderProposal ProposalFor(
        IReadOnlyList<ReviewLine> lines,
        IReadOnlyList<ReviewRule>? rules = null,
        IReadOnlyList<SpreadKind>? spreadKinds = null
    ) =>
        RunningOrderSuggestion.ProposalFor(
            new()
            {
                Lines = lines,
                Rules = rules ?? [],
                SpreadKinds = spreadKinds ?? [],
            }
        );

    private static IReadOnlyList<LineKey> CanonicalCheapestByBruteForce(
        RunningOrderReviewInput input
    )
    {
        var pipeline = RunningOrderCostPipeline.For(input);
        return PermutationsOf([.. input.Lines.Select(line => line.Key).OrderBy(key => key.ActId)])
            .Where(order => KeepsPinsAndBlocks(order, input.Lines))
            .MinBy(order => PrimaryAndRoomOf(pipeline.CostsOf(order)))!;
    }

    private static (int Primary, int Room) PrimaryAndRoomOf(IReadOnlyList<StepCost> costs) =>
        (
            costs
                .Where(cost => cost.Step != RunningOrderCostStep.ChangeoverRoom)
                .Sum(cost => cost.Cost),
            costs.Single(cost => cost.Step == RunningOrderCostStep.ChangeoverRoom).Cost
        );

    private static bool KeepsPinsAndBlocks(
        IReadOnlyList<LineKey> order,
        IReadOnlyList<ReviewLine> lines
    )
    {
        var positions = order
            .Select((key, index) => (key, index))
            .ToDictionary(pair => pair.key, pair => pair.index);
        var placed = lines
            .Where(line => line.Position is not null)
            .OrderBy(line => line.Position)
            .ToList();

        return lines.Where(line => line.IsPinned).All(line => positions[line.Key] == line.Position)
            && placed
                .Zip(placed.Skip(1))
                .Where(pair =>
                    pair.First.BlockKey is not null && pair.First.BlockKey == pair.Second.BlockKey
                )
                .All(pair => positions[pair.Second.Key] == positions[pair.First.Key] + 1);
    }

    internal static IReadOnlyList<ReviewLine> MessyEvening() =>
        [
            Nummer(11, 0, Anna),
            Nummer(13, 1, Anna),
            Nummer(15, 2, Anna),
            Nummer(12, 3, Ben),
            Nummer(14, 4, Ben),
            Nummer(16, 5, Ben),
            Nummer(17, 6, Carl),
            Nummer(19, 7, Carl),
            Nummer(21, 8, Carl),
            Nummer(18, null, Dora),
            Nummer(20, null, Dora),
            Nummer(22, null, Dora),
        ];
}
