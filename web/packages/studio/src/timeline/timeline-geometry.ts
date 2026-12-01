import type { KkTimelineDensity } from '@furria/ui/KkTimeline';
import { loudestPeakOf, waveformBetween } from '../models/mix-waveform';
import type { CountMark, MusicSegment, TimelineRange } from '../models/music-timeline';
import type { AudioPeaks } from '../models/studio-schemas';

const TICK_STEPS_SECONDS: readonly number[] = [1, 2, 5, 10, 15, 30, 60, 120];
export const RULER_LABEL_PX = 120;
const FIRST_COUNT = 1;
const SECONDS_PER_MINUTE = 60;

export type TimelineDensity = KkTimelineDensity;

export interface TimelineWindow {
  start: number;
  end: number;
}

export interface TimelineSpan<Key extends number | string = number> {
  key: Key;
  range: TimelineRange | null;
}

export interface ShareSpan {
  from: number;
  to: number;
}

export interface RulerTick {
  seconds: number;
  share: number;
  label: string;
}

export const laneKeysShownOf = (density: TimelineDensity): boolean => density !== 'strip';

export interface NamedStep {
  key: number;
  number: number;
  name: string;
}

export interface NamedSteps {
  steps: readonly NamedStep[];
  activeKey: number | null;
}

export const currentStepNameOf = (steps: NamedSteps | null): string | null => {
  const current = steps?.steps.find((step) => step.key === steps.activeKey) ?? null;

  return current === null ? null : `${current.number} ${current.name}`;
};

export const shareOf = (seconds: number, length: number): number =>
  length > 0 ? Math.min(1, Math.max(0, seconds / length)) : 0;

export const tickStepOf = (pxPerSecond: number): number =>
  TICK_STEPS_SECONDS.find((step) => step * pxPerSecond >= RULER_LABEL_PX) ??
  TICK_STEPS_SECONDS.at(-1) ??
  1;

export const rulerLabelOf = (seconds: number): string => {
  const whole = Math.max(0, Math.floor(seconds));

  return `${Math.floor(whole / SECONDS_PER_MINUTE)}:${String(whole % SECONDS_PER_MINUTE).padStart(2, '0')}`;
};

export const rulerTicksOf = (length: number, pxPerSecond: number): RulerTick[] => {
  if (length <= 0 || pxPerSecond <= 0) {
    return [];
  }

  const step = tickStepOf(pxPerSecond);
  const count = Math.floor(length / step);

  return Array.from({ length: count + 1 }, (_, index) => index * step)
    .filter((seconds) => seconds < length)
    .map((seconds) => ({ seconds, share: seconds / length, label: rulerLabelOf(seconds) }));
};

export const spanSharesOf = <T extends TimelineSpan<number | string>>(
  spans: readonly T[],
  length: number,
): (T & ShareSpan)[] =>
  length <= 0
    ? []
    : spans.flatMap((span) =>
        span.range === null
          ? []
          : [
              {
                ...span,
                from: shareOf(span.range.start, length),
                to: shareOf(span.range.end, length),
              },
            ],
      );

export interface CountTick {
  share: number;
  first: boolean;
}

const MIN_COUNT_GAP_PX = 6;

export const countTicksOf = (
  marks: readonly CountMark[],
  length: number,
  pxPerSecond: number,
): CountTick[] =>
  length <= 0
    ? []
    : marks
        .filter((mark, index) => {
          const previous = marks[index - 1];

          return (
            mark.count === FIRST_COUNT ||
            previous === undefined ||
            (mark.seconds - previous.seconds) * pxPerSecond >= MIN_COUNT_GAP_PX
          );
        })
        .map((mark) => ({
          share: shareOf(mark.seconds, length),
          first: mark.count === FIRST_COUNT,
        }));

export const cutSharesOf = (segments: readonly MusicSegment[], length: number): number[] =>
  length <= 0 ? [] : segments.slice(1).map((segment) => shareOf(segment.timelineStart, length));

export const stripWaveOf = (
  segments: readonly MusicSegment[],
  peaks: ReadonlyMap<number, AudioPeaks>,
  window: TimelineWindow,
  length: number,
  barCount: number,
): number[] =>
  waveformBetween(
    segments,
    peaks,
    window.start * length,
    window.end * length,
    barCount,
    loudestPeakOf(segments, peaks),
  );
