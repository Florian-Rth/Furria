using Furria.Core.RunningOrders;
using Xunit;

namespace Furria.Api.Tests.RunningOrders;

public sealed class RunningOrderReviewTests
{
    private const int Garde = 1;
    private const int Rede = 2;
    private const int Showtanz = 3;
    private const int Buett = 4;
    private const int Finale = 5;
    private const int SpeechKind = 902;

    private const int Anna = 101;
    private const int Clara = 103;

    [Fact]
    public void Should_HintTightChangeover_When_OneBetweenSharedPerson()
    {
        var findings = FindingsOf([
            Nummer(Garde, 0, Anna),
            Nummer(Rede, 1, Clara),
            Nummer(Showtanz, 2, Anna),
        ]);

        var finding = Assert.Single(findings);
        Assert.Equal(FindingKind.TightChangeover, finding.Kind);
        Assert.Equal(FindingSeverity.Hint, finding.Severity);
        Assert.Equal([LineKey.OfAct(Garde), LineKey.OfAct(Showtanz)], finding.Lines);
        Assert.Equal([Anna], finding.PersonIds);
    }

    [Fact]
    public void Should_ReportMustRuleBroken_When_MustFirstBroken()
    {
        var findings = FindingsOf(
            [Nummer(Garde, 0), Nummer(Finale, 1)],
            [Rule(RunningOrderRuleKind.First, RuleStrength.Must, Finale, ruleId: 7)]
        );

        var finding = Assert.Single(findings);
        Assert.Equal(FindingKind.MustRuleBroken, finding.Kind);
        Assert.Equal(FindingSeverity.Conflict, finding.Severity);
        Assert.Equal([LineKey.OfAct(Finale)], finding.Lines);
        Assert.Equal(7, finding.RuleId);
        Assert.Null(finding.ActWishId);
    }

    [Fact]
    public void Should_FindNothing_When_TwoActsOfAKindThatIsNotKeptApartFollowEachOther()
    {
        var findings = FindingsOf([Speech(Rede, 0), Speech(Buett, 1)]);

        Assert.Empty(findings);
    }

    [Theory]
    [InlineData(RuleStrength.Must, FindingKind.MustRuleBroken, FindingSeverity.Conflict)]
    [InlineData(RuleStrength.Prefer, FindingKind.PreferRuleMissed, FindingSeverity.Hint)]
    public void Should_NameTheKeptApartKind_When_TwoActsOfItFollowEachOther(
        RuleStrength spread,
        FindingKind kind,
        FindingSeverity severity
    )
    {
        var findings = FindingsOf(
            [Speech(Rede, 0), Speech(Buett, 1), Nummer(Finale, 2)],
            spreadKinds: [new SpreadKind(SpeechKind, spread)]
        );

        var finding = Assert.Single(findings);
        Assert.Equal((kind, severity), (finding.Kind, finding.Severity));
        Assert.Equal([LineKey.OfAct(Rede), LineKey.OfAct(Buett)], finding.Lines);
        Assert.Equal(((int?)SpeechKind, (int?)null), (finding.ActKindId, finding.RuleId));
    }

    [Fact]
    public void Should_CountThirdsRoundedUp_When_EarlyLateThirds()
    {
        var findings = FindingsOf(
            [Nummer(Garde, 0), Nummer(Rede, 1), Nummer(Showtanz, 2), Nummer(Buett, 3)],
            [
                Rule(RunningOrderRuleKind.Early, RuleStrength.Must, Rede, ruleId: 1),
                Rule(RunningOrderRuleKind.Early, RuleStrength.Must, Showtanz, ruleId: 2),
                Rule(RunningOrderRuleKind.Late, RuleStrength.Must, Showtanz, ruleId: 3),
                Rule(RunningOrderRuleKind.Late, RuleStrength.Must, Rede, ruleId: 4),
            ]
        );

        Assert.Equal([4, 2], findings.Select(finding => finding.RuleId));
        Assert.All(findings, finding => Assert.Equal(FindingKind.MustRuleBroken, finding.Kind));
    }

    [Fact]
    public void Should_LeaveTheTightChangeoverOut_When_ThePersonIsAlsoInTheMiddleNummer()
    {
        var findings = FindingsOf([
            Nummer(Garde, 0, Anna),
            Nummer(Rede, 1, Anna),
            Nummer(Showtanz, 2, Anna),
        ]);

        Assert.Equal(
            [FindingKind.NoChangeover, FindingKind.NoChangeover],
            findings.Select(finding => finding.Kind)
        );
    }

    private static IReadOnlyList<RunningOrderFinding> FindingsOf(
        IReadOnlyList<ReviewLine> lines,
        IReadOnlyList<ReviewRule>? rules = null,
        IReadOnlyList<SpreadKind>? spreadKinds = null
    ) =>
        RunningOrderReview.FindingsOf(
            new()
            {
                Lines = lines,
                Rules = rules ?? [],
                SpreadKinds = spreadKinds ?? [],
            }
        );

    private static ReviewLine Nummer(int actId, int? position, params int[] presentPersonIds) =>
        new()
        {
            Key = LineKey.OfAct(actId),
            ActKindId = null,
            HasGroup = false,
            Position = position,
            IsPinned = false,
            BlockKey = null,
            Cast = [.. presentPersonIds.Select(personId => new ReviewCastMember(personId, false))],
        };

    private static ReviewLine Speech(int actId, int position) =>
        Nummer(actId, position) with
        {
            ActKindId = SpeechKind,
        };

    private static ReviewRule Rule(
        RunningOrderRuleKind kind,
        RuleStrength strength,
        int? actId,
        int ruleId,
        int? otherActId = null
    ) =>
        new()
        {
            Kind = kind,
            Strength = strength,
            ActId = actId,
            OtherActId = otherActId,
            RuleId = ruleId,
            ActWishId = null,
        };
}
