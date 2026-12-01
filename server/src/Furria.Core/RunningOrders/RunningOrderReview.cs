using System.Diagnostics.Contracts;

namespace Furria.Core.RunningOrders;

public static class RunningOrderReview
{
    [Pure]
    public static IReadOnlyList<RunningOrderFinding> FindingsOf(RunningOrderReviewInput input)
    {
        var evening = Evening.Of(input.Lines);
        IEnumerable<RunningOrderFinding> findings =
        [
            .. ChangeoverFindingsOf(evening),
            .. input.Rules.SelectMany(rule => RuleFindingsOf(evening, rule)),
            .. input.SpreadKinds.SelectMany(spread => SpreadFindingsOf(evening, spread)),
            .. CastFindingsOf(input.Lines),
            .. UnplacedFindingsOf(input.Lines),
        ];

        return InReadingOrder(findings, evening);
    }

    [Pure]
    private static IEnumerable<RunningOrderFinding> ChangeoverFindingsOf(Evening evening)
    {
        var sequence = evening.Sequence;
        for (var index = 0; index + 1 < sequence.Count; index++)
        {
            var shared = SharedPresentPersons(sequence[index], sequence[index + 1]);
            if (shared.Count > 0)
                yield return FindingOf(
                    FindingKind.NoChangeover,
                    FindingSeverity.Conflict,
                    [sequence[index].Key, sequence[index + 1].Key],
                    shared
                );
        }

        for (var index = 0; index + 2 < sequence.Count; index++)
        {
            var between = sequence[index + 1];
            var tight = SharedPresentPersons(sequence[index], sequence[index + 2])
                .Except(PresentPersonsOf(between))
                .ToList();
            if (tight.Count > 0)
                yield return FindingOf(
                    FindingKind.TightChangeover,
                    FindingSeverity.Hint,
                    [sequence[index].Key, sequence[index + 2].Key],
                    tight
                );
        }
    }

    [Pure]
    private static IEnumerable<RunningOrderFinding> RuleFindingsOf(Evening evening, ReviewRule rule)
    {
        if (rule.ActId is not { } actId || !evening.Places(actId))
            return [];
        if (RunningOrderRuleKinds.IsAboutTwoActs(rule.Kind) && !IsOtherPlaced(evening, rule))
            return [];

        IReadOnlyList<LineKey> lines = RunningOrderRuleKinds.IsAboutTwoActs(rule.Kind)
            ? [LineKey.OfAct(actId), LineKey.OfAct(rule.OtherActId!.Value)]
            : [LineKey.OfAct(actId)];

        return IsMet(evening, rule, actId) ? [] : [BrokenRuleFinding(lines, rule)];
    }

    [Pure]
    private static bool IsOtherPlaced(Evening evening, ReviewRule rule) =>
        rule.OtherActId is { } otherActId && evening.Places(otherActId);

    [Pure]
    private static bool IsMet(Evening evening, ReviewRule rule, int actId)
    {
        var index = evening.IndexOf(actId);
        var count = evening.Sequence.Count;

        return rule.Kind switch
        {
            RunningOrderRuleKind.First => index == 0,
            RunningOrderRuleKind.Last => index == count - 1,
            RunningOrderRuleKind.FirstHalf => EveningSections.IsInFirstHalf(index, count),
            RunningOrderRuleKind.SecondHalf => !EveningSections.IsInFirstHalf(index, count),
            RunningOrderRuleKind.Early => EveningSections.IsEarly(index, count),
            RunningOrderRuleKind.Late => EveningSections.IsLate(index, count),
            RunningOrderRuleKind.Before => index < evening.IndexOf(rule.OtherActId!.Value),
            RunningOrderRuleKind.After => index > evening.IndexOf(rule.OtherActId!.Value),
            RunningOrderRuleKind.Apart => Math.Abs(index - evening.IndexOf(rule.OtherActId!.Value))
                >= 2,
            _ => true,
        };
    }

    [Pure]
    private static IEnumerable<RunningOrderFinding> SpreadFindingsOf(
        Evening evening,
        SpreadKind spread
    ) =>
        AdjacentPairsOfKind(evening, spread.ActKindId)
            .Select(pair => BrokenSpreadFinding([pair.First.Key, pair.Second.Key], spread));

    [Pure]
    private static IEnumerable<(ReviewLine First, ReviewLine Second)> AdjacentPairsOfKind(
        Evening evening,
        int actKindId
    ) =>
        evening
            .Sequence.Zip(evening.Sequence.Skip(1))
            .Where(pair => pair.First.ActKindId == actKindId && pair.Second.ActKindId == actKindId);

    [Pure]
    private static IEnumerable<RunningOrderFinding> CastFindingsOf(IReadOnlyList<ReviewLine> lines)
    {
        foreach (var line in lines)
        {
            var absent = line
                .Cast.Where(member => member.IsAbsent)
                .Select(member => member.PersonId)
                .Order()
                .ToList();
            if (absent.Count == 0)
                continue;

            yield return line.HasGroup && absent.Count == line.Cast.Count
                ? FindingOf(FindingKind.NobodyThere, FindingSeverity.Conflict, [line.Key], absent)
                : FindingOf(FindingKind.Absences, FindingSeverity.Hint, [line.Key], absent);
        }
    }

    [Pure]
    private static IEnumerable<RunningOrderFinding> UnplacedFindingsOf(
        IReadOnlyList<ReviewLine> lines
    ) =>
        lines
            .Where(line => line.Position is null)
            .Select(line => FindingOf(FindingKind.Unplaced, FindingSeverity.Hint, [line.Key], []));

    [Pure]
    private static IReadOnlyList<RunningOrderFinding> InReadingOrder(
        IEnumerable<RunningOrderFinding> findings,
        Evening evening
    ) =>
        [
            .. findings
                .Select(finding =>
                    (Finding: finding, Ranks: finding.Lines.Select(evening.RankOf).ToList())
                )
                .OrderBy(ranked => ranked.Ranks.Min())
                .ThenBy(ranked => ranked.Finding.Kind)
                .ThenBy(ranked => ranked.Ranks, RankListComparer.Instance)
                .ThenBy(ranked => ranked.Finding.RuleId ?? 0)
                .ThenBy(ranked => ranked.Finding.ActWishId ?? 0)
                .ThenBy(ranked => ranked.Finding.ActKindId ?? 0)
                .Select(ranked => ranked.Finding),
        ];

    [Pure]
    private static IReadOnlyList<int> SharedPresentPersons(ReviewLine first, ReviewLine second) =>
        [.. PresentPersonsOf(first).Intersect(PresentPersonsOf(second)).Order()];

    [Pure]
    private static IEnumerable<int> PresentPersonsOf(ReviewLine line) =>
        line.Cast.Where(member => !member.IsAbsent).Select(member => member.PersonId);

    [Pure]
    private static RunningOrderFinding BrokenRuleFinding(
        IReadOnlyList<LineKey> lines,
        ReviewRule rule
    ) =>
        BrokenFinding(rule.Strength, lines) with
        {
            RuleId = rule.RuleId,
            ActWishId = rule.ActWishId,
        };

    [Pure]
    private static RunningOrderFinding BrokenSpreadFinding(
        IReadOnlyList<LineKey> lines,
        SpreadKind spread
    ) => BrokenFinding(spread.Strength, lines) with { ActKindId = spread.ActKindId };

    [Pure]
    private static RunningOrderFinding BrokenFinding(
        RuleStrength strength,
        IReadOnlyList<LineKey> lines
    ) =>
        strength == RuleStrength.Must
            ? FindingOf(FindingKind.MustRuleBroken, FindingSeverity.Conflict, lines, [])
            : FindingOf(FindingKind.PreferRuleMissed, FindingSeverity.Hint, lines, []);

    [Pure]
    private static RunningOrderFinding FindingOf(
        FindingKind kind,
        FindingSeverity severity,
        IReadOnlyList<LineKey> lines,
        IReadOnlyList<int> personIds
    ) =>
        new()
        {
            Kind = kind,
            Severity = severity,
            Lines = lines,
            PersonIds = personIds,
            RuleId = null,
            ActWishId = null,
            ActKindId = null,
        };

    private sealed class RankListComparer : IComparer<List<int>>
    {
        public static readonly RankListComparer Instance = new();

        public int Compare(List<int>? x, List<int>? y)
        {
            var first = x ?? [];
            var second = y ?? [];
            for (var index = 0; index < Math.Min(first.Count, second.Count); index++)
            {
                var order = first[index].CompareTo(second[index]);
                if (order != 0)
                    return order;
            }

            return first.Count.CompareTo(second.Count);
        }
    }
}
