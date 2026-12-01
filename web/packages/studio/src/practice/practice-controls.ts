import type { TimelineRange } from '@furria/studio/music-timeline';
import { stepRangeOf } from '@furria/studio/music-timeline';
import type { StudioStep, StudioVideo } from '@furria/studio/studio-schemas';
import { latestFirst, overlapsRange, videoForStepOf } from '@furria/studio/studio-videos';
import { isPlayableVideo, videoSecondsAt } from '@furria/studio/video-sync';
import { shownStepOf } from './practice-stepping';

export type HeroKind = 'video' | 'stage';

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
  steps: readonly StudioStep[],
  seconds: number,
): StudioVideo | null => {
  const step = shownStepOf(steps, seconds);
  const range = step === null ? null : stepRangeOf(step);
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
