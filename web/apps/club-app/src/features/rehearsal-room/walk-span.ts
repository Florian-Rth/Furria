import type { CountMark, TimelineRange } from '@furria/studio/music-timeline';
import { countsAtOf, WALK_COUNTS } from '@furria/studio/step-walks';

const TENTHS = 10;

export type WalkSpan =
  | { kind: 'eight'; first: number; last: number }
  | { kind: 'counts'; length: number; early: number }
  | { kind: 'seconds'; length: number; early: number };

const tenthsOf = (seconds: number): number => Math.round(seconds * TENTHS) / TENTHS;

export const walkSpanOf = (
  window: TimelineRange,
  at: number,
  marks: readonly CountMark[],
): WalkSpan => {
  if (marks.length === 0) {
    return {
      kind: 'seconds',
      length: tenthsOf(window.end - window.start),
      early: tenthsOf(at - window.end),
    };
  }

  const stepCounts = countsAtOf(at, marks);
  const before = Math.round(stepCounts - countsAtOf(window.start, marks));
  const early = Math.round(stepCounts - countsAtOf(window.end, marks));

  const last = WALK_COUNTS - early;

  return before <= WALK_COUNTS
    ? { kind: 'eight', first: Math.min(WALK_COUNTS + 1 - before, last), last }
    : { kind: 'counts', length: before - early, early };
};
