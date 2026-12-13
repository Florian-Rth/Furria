using System.Diagnostics.Contracts;
using Furria.Application.RunningOrders;
using Furria.Core.RunningOrders;

namespace Furria.Api.Endpoints.RunningOrders;

public sealed record RunningOrderActDto
{
    public required int ActId { get; init; }

    public required string Name { get; init; }

    public required ActKindDto? ActKind { get; init; }

    public required ActGroupDto? Group { get; init; }

    public required IReadOnlyList<CastPersonDto> Cast { get; init; }

    [Pure]
    public static RunningOrderActDto From(RunningOrderActDetails act) =>
        new()
        {
            ActId = act.ActId,
            Name = act.Name,
            ActKind = ActKindDto.From(act.ActKind),
            Group = ActGroupDto.From(act.Group),
            Cast = [.. act.Cast.Select(CastPersonDto.From)],
        };
}

public sealed record RunningOrderLineDto
{
    public required int LineId { get; init; }

    public required RunningOrderActDto Act { get; init; }

    public required int? Position { get; init; }

    public required bool Pinned { get; init; }

    public required int? BlockKey { get; init; }

    [Pure]
    public static RunningOrderLineDto From(RunningOrderLineDetails line) =>
        new()
        {
            LineId = line.LineId,
            Act = RunningOrderActDto.From(line.Act),
            Position = line.Position,
            Pinned = line.IsPinned,
            BlockKey = line.BlockKey,
        };
}

public sealed record RunningOrderRuleDto
{
    public required int RuleId { get; init; }

    public required RunningOrderRuleKind Kind { get; init; }

    public required RuleStrength Strength { get; init; }

    public required int? ActId { get; init; }

    public required int? OtherActId { get; init; }

    [Pure]
    public static RunningOrderRuleDto From(RunningOrderRuleDetails rule) =>
        new()
        {
            RuleId = rule.RuleId,
            Kind = rule.Kind,
            Strength = rule.Strength,
            ActId = rule.ActId,
            OtherActId = rule.OtherActId,
        };
}

public sealed record RunningOrderActWishDto
{
    public required int ActWishId { get; init; }

    public required int ActId { get; init; }

    public required RunningOrderRuleKind Kind { get; init; }

    public required RuleStrength Strength { get; init; }

    public required bool Suspended { get; init; }

    [Pure]
    public static RunningOrderActWishDto From(RunningOrderActWishDetails wish) =>
        new()
        {
            ActWishId = wish.Wish.ActWishId,
            ActId = wish.Wish.ActId,
            Kind = wish.Wish.Kind,
            Strength = wish.Wish.Strength,
            Suspended = wish.IsSuspended,
        };
}

public sealed record RunningOrderSpreadKindDto
{
    public required int ActKindId { get; init; }

    public required string Name { get; init; }

    public required RuleStrength Spread { get; init; }

    public required bool Paused { get; init; }

    [Pure]
    public static RunningOrderSpreadKindDto From(RunningOrderSpreadKindDetails kind) =>
        new()
        {
            ActKindId = kind.ActKindId,
            Name = kind.Name,
            Spread = kind.Spread,
            Paused = kind.IsPaused,
        };
}

public sealed record RunningOrderFindingDto
{
    public required FindingKind Kind { get; init; }

    public required FindingSeverity Severity { get; init; }

    public required IReadOnlyList<int> LineIds { get; init; }

    public required IReadOnlyList<int> PersonIds { get; init; }

    public required int? RuleId { get; init; }

    public required int? ActWishId { get; init; }

    public required int? ActKindId { get; init; }

    [Pure]
    public static RunningOrderFindingDto From(RunningOrderFindingDetails finding) =>
        new()
        {
            Kind = finding.Kind,
            Severity = finding.Severity,
            LineIds = finding.LineIds,
            PersonIds = finding.PersonIds,
            RuleId = finding.RuleId,
            ActWishId = finding.ActWishId,
            ActKindId = finding.ActKindId,
        };
}

public sealed record RunningOrderLineDataDto
{
    public const string SubjectMessage = "Jede Zeile nennt genau einen Auftritt oder eine Gruppe.";

    public int? ActId { get; init; }

    public int? GroupId { get; init; }

    public required int? Position { get; init; }

    public required bool Pinned { get; init; }

    public required int? BlockKey { get; init; }

    [Pure]
    public bool NamesActOrGroup() => ActId is null ? GroupId is > 0 : ActId > 0 && GroupId is null;

    [Pure]
    public RunningOrderLineDraft ToDraft() =>
        new()
        {
            Key = GroupId is { } groupId ? LineKey.OfGroup(groupId) : LineKey.OfAct(ActId!.Value),
            Position = Position,
            IsPinned = Pinned,
            BlockKey = BlockKey,
        };
}

public sealed record RunningOrderRuleDataDto
{
    public required RunningOrderRuleKind Kind { get; init; }

    public required RuleStrength Strength { get; init; }

    public required int? ActId { get; init; }

    public required int? OtherActId { get; init; }

    [Pure]
    public RunningOrderRuleDraft ToDraft() =>
        new()
        {
            Kind = Kind,
            Strength = Strength,
            ActId = ActId,
            OtherActId = OtherActId,
        };
}
