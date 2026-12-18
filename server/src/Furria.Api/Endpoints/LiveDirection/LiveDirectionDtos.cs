using Furria.Api.Endpoints.RunningOrders;
using Furria.Application.LiveDirection;
using Furria.Core.LiveDirection;
using Furria.Core.RunningOrders;

namespace Furria.Api.Endpoints.LiveDirection;

public sealed record LiveEveningDto
{
    public required int LiveEveningId { get; init; }

    public required bool Trial { get; init; }

    public required LiveEveningPhase Phase { get; init; }

    public required int Version { get; init; }

    public required DateTimeOffset StartedAt { get; init; }

    public required DateTimeOffset? EndedAt { get; init; }

    public static LiveEveningDto? From(LiveEveningDetails? evening) =>
        evening is null
            ? null
            : new()
            {
                LiveEveningId = evening.LiveEveningId,
                Trial = evening.IsTrial,
                Phase = evening.Phase,
                Version = evening.Version,
                StartedAt = evening.StartedAt,
                EndedAt = evening.EndedAt,
            };
}

public sealed record LiveDirectionLineDto
{
    public required int ActId { get; init; }

    public required string Name { get; init; }

    public required ActKindDto? ActKind { get; init; }

    public required ActGroupDto? Group { get; init; }

    public required IReadOnlyList<CastPersonDto> Cast { get; init; }

    public required LiveLineState State { get; init; }

    public static LiveDirectionLineDto From(LiveDirectionLineDetails line) =>
        new()
        {
            ActId = line.ActId,
            Name = line.Name,
            ActKind = ActKindDto.From(line.ActKind),
            Group = ActGroupDto.From(line.Group),
            Cast = [.. line.Cast.Select(CastPersonDto.From)],
            State = line.State,
        };
}

public sealed record LiveDirectionFindingDto
{
    public required FindingKind Kind { get; init; }

    public required FindingSeverity Severity { get; init; }

    public required IReadOnlyList<int> ActIds { get; init; }

    public required IReadOnlyList<int> PersonIds { get; init; }

    public required int? RuleId { get; init; }

    public required int? ActWishId { get; init; }

    public required int? ActKindId { get; init; }

    public static LiveDirectionFindingDto From(LiveDirectionFindingDetails finding) =>
        new()
        {
            Kind = finding.Kind,
            Severity = finding.Severity,
            ActIds = finding.ActIds,
            PersonIds = finding.PersonIds,
            RuleId = finding.RuleId,
            ActWishId = finding.ActWishId,
            ActKindId = finding.ActKindId,
        };
}

public sealed record LiveDirectionReviewDto
{
    public required IReadOnlyList<RunningOrderRuleDto> Rules { get; init; }

    public required IReadOnlyList<RunningOrderActWishDto> ActWishes { get; init; }

    public required IReadOnlyList<RunningOrderSpreadKindDto> SpreadKinds { get; init; }

    public required IReadOnlyList<LiveDirectionFindingDto> Findings { get; init; }

    public static LiveDirectionReviewDto From(LiveDirectionReviewDetails review) =>
        new()
        {
            Rules = [.. review.Rules.Select(RunningOrderRuleDto.From)],
            ActWishes = [.. review.ActWishes.Select(RunningOrderActWishDto.From)],
            SpreadKinds = [.. review.SpreadKinds.Select(RunningOrderSpreadKindDto.From)],
            Findings = [.. review.Findings.Select(LiveDirectionFindingDto.From)],
        };
}

public sealed record LiveWaitingPushDto
{
    public required LivePushKind Kind { get; init; }

    public required int ActId { get; init; }

    public required string ActName { get; init; }

    public required string? GroupName { get; init; }

    public required DateTimeOffset DueAt { get; init; }

    public static LiveWaitingPushDto From(LiveWaitingPushDetails push) =>
        new()
        {
            Kind = push.Kind,
            ActId = push.ActId,
            ActName = push.ActName,
            GroupName = push.GroupName,
            DueAt = push.DueAt,
        };
}

public sealed record LiveMonitorDto
{
    public required int MonitorId { get; init; }

    public required DateTimeOffset PairedAt { get; init; }

    public static LiveMonitorDto From(LiveMonitorDetails monitor) =>
        new() { MonitorId = monitor.MonitorId, PairedAt = monitor.PairedAt };
}
