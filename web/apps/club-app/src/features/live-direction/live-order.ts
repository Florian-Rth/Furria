import { draftReviewInputOf, placedLinesOf } from '@/features/running-order/running-order-ops';
import { actLineKeyOf, ruleKeyOf } from '@/features/running-order/running-order-review';
import type { DraftLine, ReviewFinding, RunningOrderDraft } from '@/features/running-order/types';
import type { AddableAct, LiveDirectionEvent, LiveDirectionLine, LiveLineState } from './schemas';

export const isPlayedState = (state: LiveLineState): boolean =>
  state === 'done' || state === 'onStage';

export const isPlayed = (line: LiveDirectionLine): boolean => isPlayedState(line.state);

export const upcomingActIdsOf = (lines: readonly LiveDirectionLine[]): number[] =>
  lines.filter((line) => !isPlayed(line)).map((line) => line.actId);

const asAddable = ({ actId, name, actKind, group, cast }: LiveDirectionLine): AddableAct => ({
  actId,
  name,
  actKind,
  group,
  cast,
});

const draftLineOf = (line: LiveDirectionLine): DraftLine => ({
  key: actLineKeyOf(line.actId),
  lineId: null,
  act: asAddable(line),
  placed: true,
  pinned: isPlayed(line),
  blockKey: null,
});

export const liveDraftOf = (event: LiveDirectionEvent): RunningOrderDraft => ({
  version: event.evening?.version ?? null,
  lines: event.lines.map(draftLineOf),
  ...draftReviewInputOf(event.review),
});

export const draftUpcomingOf = (draft: RunningOrderDraft): number[] =>
  placedLinesOf(draft)
    .filter((line) => !line.pinned)
    .flatMap((line) => (line.act.actId === null ? [] : [line.act.actId]));

export const liveFindingsOf = (event: LiveDirectionEvent): ReviewFinding[] =>
  event.review.findings.map((finding) => ({
    kind: finding.kind,
    severity: finding.severity,
    lineKeys: finding.actIds.map(actLineKeyOf),
    personIds: finding.personIds,
    ruleKey: finding.ruleId === null ? null : ruleKeyOf(finding.ruleId),
    actWishId: finding.actWishId,
    actKindId: finding.actKindId,
  }));

const asComing = (act: AddableAct): LiveDirectionLine => ({ ...act, state: 'coming' });

export const withUpcoming = (
  event: LiveDirectionEvent,
  actIds: readonly number[],
): LiveDirectionEvent => {
  const kept = new Set(actIds);
  const known = new Map(
    [...event.lines, ...event.addableActs.map(asComing)].map((line) => [line.actId, line]),
  );
  const upcoming = actIds.flatMap((actId, index): LiveDirectionLine[] => {
    const line = known.get(actId);

    return line === undefined ? [] : [{ ...line, state: index === 0 ? 'next' : 'coming' }];
  });
  const dropped = event.lines
    .filter((line) => !isPlayed(line) && !kept.has(line.actId))
    .map(asAddable);

  return {
    ...event,
    lines: [...event.lines.filter(isPlayed), ...upcoming],
    addableActs: [...event.addableActs.filter((act) => !kept.has(act.actId)), ...dropped],
  };
};

export const withActOut = (actIds: readonly number[], actId: number): number[] =>
  actIds.filter((candidate) => candidate !== actId);

export const withActBack = (actIds: readonly number[], actId: number, at: number): number[] => {
  const rest = withActOut(actIds, actId);
  const index = Math.max(0, Math.min(at, rest.length));

  return [...rest.slice(0, index), actId, ...rest.slice(index)];
};

export const withActAppended = (actIds: readonly number[], actId: number): number[] => [
  ...withActOut(actIds, actId),
  actId,
];
