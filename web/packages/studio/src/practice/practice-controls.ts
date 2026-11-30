import type { TimelineRange } from '@furria/studio/music-timeline';
import { partOfStep, partRangeOf, stepRangeOf } from '@furria/studio/music-timeline';
import type { StudioPart, StudioStep, StudioVideo } from '@furria/studio/studio-schemas';
import { latestFirst, overlapsRange, videoForStepOf } from '@furria/studio/studio-videos';
import { isPlayableVideo, videoSecondsAt } from '@furria/studio/video-sync';
import { shownStepOf } from './practice-stepping';

export type LoopKind = 'off' | 'step' | 'part';
export type HeroKind = 'video' | 'stage';

const sameRange = (left: TimelineRange | null, right: TimelineRange | null): boolean =>
  left !== null && right !== null && left.start === right.start && left.end === right.end;

const partRangeOfStep = (
  step: StudioStep,
  parts: readonly StudioPart[],
  steps: readonly StudioStep[],
): TimelineRange | null => {
  const part = partOfStep(parts, step.stepId);

  return part === null ? stepRangeOf(step) : partRangeOf(part, steps);
};

export const loopKindOf = (
  loop: TimelineRange | null,
  step: StudioStep | null,
  parts: readonly StudioPart[],
  steps: readonly StudioStep[],
): LoopKind => {
  if (loop === null) {
    return 'off';
  }
  if (step !== null && sameRange(loop, stepRangeOf(step))) {
    return 'step';
  }
  if (step !== null && sameRange(loop, partRangeOfStep(step, parts, steps))) {
    return 'part';
  }

  return 'step';
};

export const loopRangeOf = (
  kind: LoopKind,
  step: StudioStep | null,
  parts: readonly StudioPart[],
  steps: readonly StudioStep[],
): TimelineRange | null => {
  if (kind === 'off' || step === null) {
    return null;
  }

  return kind === 'step' ? stepRangeOf(step) : partRangeOfStep(step, parts, steps);
};

const overlaps = (video: StudioVideo, range: TimelineRange): boolean =>
  isPlayableVideo(video) && overlapsRange(video, range);

const coversMoment = (video: StudioVideo, seconds: number): boolean =>
  videoSecondsAt(video, seconds) !== null;

const topmostOf = (videos: readonly StudioVideo[], step: StudioStep | null): StudioVideo | null => {
  const range = step === null ? null : stepRangeOf(step);

  return range === null ? null : videoForStepOf(videos, range);
};

export const lineVideoOf = (
  videos: readonly StudioVideo[],
  steps: readonly StudioStep[],
  seconds: number,
): StudioVideo | null => {
  const topmost = topmostOf(videos, shownStepOf(steps, seconds));
  const playing = latestFirst(videos.filter((video) => coversMoment(video, seconds)));

  return topmost !== null && playing.includes(topmost) ? topmost : (playing[0] ?? null);
};

export const practiceVideoOf = (
  videos: readonly StudioVideo[],
  parts: readonly StudioPart[],
  steps: readonly StudioStep[],
  seconds: number,
): StudioVideo | null => {
  const step = shownStepOf(steps, seconds);
  const range = step === null ? null : partRangeOfStep(step, parts, steps);
  const still = range === null ? [] : latestFirst(videos.filter((video) => overlaps(video, range)));

  return lineVideoOf(videos, steps, seconds) ?? topmostOf(videos, step) ?? still[0] ?? null;
};

export const videoSourceOf = (
  video: StudioVideo,
  compact: boolean,
): { video: string; poster: string } => ({
  video: compact ? video.urls.compact : video.urls.video,
  poster: video.urls.poster,
});

export const heroOf = (video: StudioVideo | null): HeroKind => (video === null ? 'stage' : 'video');
