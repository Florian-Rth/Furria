import type { CountMark, TimelineRange } from '../models/music-timeline';
import { STEP_BORDER_TOLERANCE_SECONDS } from '../models/step-borders';

export const SHORTEST_STEP_SECONDS = 0.25;
const NUDGE_WITHOUT_COUNTS_SECONDS = 0.1;

export interface LineStep {
  stepId: number;
  startSeconds: number;
  endSeconds: number;
}

export interface StepTaps {
  start: number;
  ends: readonly number[];
  limit: number;
  closed: boolean;
}

export type NudgeDirection = -1 | 1;

const clampedTo = (seconds: number, range: TimelineRange): number =>
  Math.min(Math.max(seconds, range.start), range.end);

const snappedWithin = (
  marks: readonly CountMark[],
  seconds: number,
  range: TimelineRange,
): number => {
  let best = clampedTo(seconds, range);
  let distance = Number.POSITIVE_INFINITY;
  for (const mark of marks) {
    const gap = Math.abs(mark.seconds - seconds);
    if (mark.seconds >= range.start && mark.seconds <= range.end && gap < distance) {
      distance = gap;
      best = mark.seconds;
    }
  }

  return best;
};

export const freeMusicAt = (
  steps: readonly LineStep[],
  length: number,
  seconds: number,
): TimelineRange | null => {
  if (seconds < 0 || seconds >= length - SHORTEST_STEP_SECONDS) {
    return null;
  }
  if (
    steps.some(
      (step) =>
        seconds >= step.startSeconds - STEP_BORDER_TOLERANCE_SECONDS &&
        seconds < step.endSeconds - STEP_BORDER_TOLERANCE_SECONDS,
    )
  ) {
    return null;
  }

  const start = Math.max(
    0,
    ...steps
      .filter((step) => step.endSeconds <= seconds + STEP_BORDER_TOLERANCE_SECONDS)
      .map((step) => step.endSeconds),
  );
  const end = Math.min(
    length,
    ...steps.filter((step) => step.startSeconds > seconds).map((step) => step.startSeconds),
  );

  return end - start < SHORTEST_STEP_SECONDS ? null : { start, end };
};

export const stepTapsAt = (
  steps: readonly LineStep[],
  marks: readonly CountMark[],
  length: number,
  seconds: number,
): StepTaps | null => {
  const free = freeMusicAt(steps, length, seconds);
  if (free === null) {
    return null;
  }

  const start = snappedWithin(marks, seconds, {
    start: free.start,
    end: free.end - SHORTEST_STEP_SECONDS,
  });

  return { start, ends: [], limit: free.end, closed: false };
};

export const lastBorderOf = (taps: StepTaps): number => taps.ends.at(-1) ?? taps.start;

export const tapReachesTheLimit = (taps: StepTaps, seconds: number): boolean =>
  seconds >= taps.limit - STEP_BORDER_TOLERANCE_SECONDS;

export const tappedAt = (
  taps: StepTaps,
  marks: readonly CountMark[],
  seconds: number,
): StepTaps | null => {
  const earliest = lastBorderOf(taps) + SHORTEST_STEP_SECONDS;
  if (taps.closed || seconds < earliest) {
    return null;
  }

  const at = snappedWithin(marks, seconds, { start: earliest, end: taps.limit });

  return { ...taps, ends: [...taps.ends, at], closed: tapReachesTheLimit(taps, at) };
};

export const closedTaps = (taps: StepTaps): StepTaps => ({ ...taps, closed: true });

const bordersOf = (taps: StepTaps): number[] => {
  const last = lastBorderOf(taps);
  const closing =
    taps.closed && taps.limit - last >= SHORTEST_STEP_SECONDS && !tapReachesTheLimit(taps, last)
      ? [taps.limit]
      : [];

  return [taps.start, ...taps.ends, ...closing];
};

export const tappedSpansOf = (taps: StepTaps): TimelineRange[] => {
  const borders = bordersOf(taps);

  return borders.slice(1).map((end, index) => ({ start: borders[index] ?? end, end }));
};

export const openStartOf = (taps: StepTaps): number | null =>
  taps.closed ? null : lastBorderOf(taps);

export const nudgedWithin = (
  marks: readonly CountMark[],
  seconds: number,
  direction: NudgeDirection,
  range: TimelineRange,
): number | null => {
  const beyond = marks
    .map((mark) => mark.seconds)
    .filter((at) =>
      direction < 0
        ? at < seconds - STEP_BORDER_TOLERANCE_SECONDS
        : at > seconds + STEP_BORDER_TOLERANCE_SECONDS,
    );
  const next =
    beyond.length === 0
      ? seconds + direction * NUDGE_WITHOUT_COUNTS_SECONDS
      : direction < 0
        ? Math.max(...beyond)
        : Math.min(...beyond);

  return next < range.start || next > range.end ? null : next;
};

export const nudgedTaps = (
  taps: StepTaps,
  marks: readonly CountMark[],
  direction: NudgeDirection,
): StepTaps | null => {
  const last = taps.ends.at(-1);
  if (last === undefined) {
    return null;
  }

  const before = taps.ends.at(-2) ?? taps.start;
  const at = nudgedWithin(marks, last, direction, {
    start: before + SHORTEST_STEP_SECONDS,
    end: taps.limit - (taps.closed ? SHORTEST_STEP_SECONDS : 0),
  });

  return at === null
    ? null
    : {
        ...taps,
        ends: [...taps.ends.slice(0, -1), at],
        closed: taps.closed || tapReachesTheLimit(taps, at),
      };
};

export const splitSecondsOf = (
  step: LineStep,
  marks: readonly CountMark[],
  seconds: number,
): number | null => {
  const range = {
    start: step.startSeconds + SHORTEST_STEP_SECONDS,
    end: step.endSeconds - SHORTEST_STEP_SECONDS,
  };

  return range.end < range.start || seconds < range.start || seconds > range.end
    ? null
    : snappedWithin(marks, seconds, range);
};

const touching = (left: number, right: number): boolean =>
  Math.abs(left - right) < STEP_BORDER_TOLERANCE_SECONDS;

export const endRangeOf = (
  steps: readonly LineStep[],
  stepId: number,
  length: number,
): TimelineRange | null => {
  const index = steps.findIndex((step) => step.stepId === stepId);
  const step = steps[index];
  if (step === undefined) {
    return null;
  }

  const next = steps[index + 1];
  const end =
    next === undefined
      ? length
      : touching(step.endSeconds, next.startSeconds)
        ? next.endSeconds - SHORTEST_STEP_SECONDS
        : next.startSeconds;

  return { start: step.startSeconds + SHORTEST_STEP_SECONDS, end };
};

export const startRangeOf = (steps: readonly LineStep[], stepId: number): TimelineRange | null => {
  const index = steps.findIndex((step) => step.stepId === stepId);
  const step = steps[index];
  if (step === undefined) {
    return null;
  }

  const previous = steps[index - 1];
  const start =
    previous === undefined
      ? 0
      : touching(previous.endSeconds, step.startSeconds)
        ? previous.startSeconds + SHORTEST_STEP_SECONDS
        : previous.endSeconds;

  return { start, end: step.endSeconds - SHORTEST_STEP_SECONDS };
};
