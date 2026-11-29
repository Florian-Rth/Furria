import type { TimelineRange } from '@furria/studio/music-timeline';
import { partRangeOf } from '@furria/studio/music-timeline';
import type { Studio, StudioPart, StudioStep, StudioVideo } from '@furria/studio/studio-schemas';
import { isPlayableVideo } from '@furria/studio/video-sync';

const START_GRAIN_SECONDS = 0.05;
const STEP_COVER_SHARE = 0.5;

export interface VideoStartInput {
  videoId: number;
  startSeconds: number;
}

export interface VideoNameInput {
  videoId: number;
  name: string | null;
}

export type VideoShelf = 'placed' | 'waiting' | 'unplaced' | 'failed';

export const videoNumberOf = (videos: readonly StudioVideo[], videoId: number): number =>
  videos.findIndex((video) => video.videoId === videoId) + 1;

export const videoSpanOf = (video: StudioVideo): TimelineRange | null =>
  video.startSeconds === null || video.durationSeconds === null
    ? null
    : { start: video.startSeconds, end: video.startSeconds + video.durationSeconds };

export const clampedVideoStartOf = (
  start: number,
  videoLength: number,
  musicLength: number,
): number => {
  const rounded = Number(
    (Math.round(start / START_GRAIN_SECONDS) * START_GRAIN_SECONDS).toFixed(2),
  );

  return Math.min(
    musicLength - START_GRAIN_SECONDS,
    Math.max(START_GRAIN_SECONDS - videoLength, rounded),
  );
};

const FINE_GRAIN_SECONDS = 0.001;

export const boundedVideoStartOf = (
  start: number,
  videoLength: number,
  musicLength: number,
): number => {
  const rounded = Number((Math.round(start / FINE_GRAIN_SECONDS) * FINE_GRAIN_SECONDS).toFixed(3));

  return Math.min(
    musicLength - START_GRAIN_SECONDS,
    Math.max(START_GRAIN_SECONDS - videoLength, rounded),
  );
};

export const videoShelfOf = (video: StudioVideo): VideoShelf => {
  if (video.state === 'failed') {
    return 'failed';
  }
  if (video.state === 'processing') {
    return 'waiting';
  }

  return video.placement === 'onTimeline' && video.startSeconds !== null ? 'placed' : 'unplaced';
};

export const needsAlignment = (video: StudioVideo): boolean =>
  video.state === 'ready' && video.placement === 'unaligned';

export const isDevelopingStudio = (studio: Studio): boolean =>
  [...studio.songs, ...studio.videos].some((item) => item.state === 'processing');

export const musicKeyOf = (studio: Studio): string =>
  studio.songs.map((song) => `${song.mediaItemId}:${song.state}`).join(',');

export const overlapsRange = (video: StudioVideo, range: TimelineRange): boolean => {
  const span = videoSpanOf(video);

  return span !== null && span.start < range.end && span.end > range.start;
};

const instantOf = (moment: string | null): number =>
  moment === null ? Number.NEGATIVE_INFINITY : Date.parse(moment);

const topmostMomentOf = (video: StudioVideo): number =>
  Math.max(instantOf(video.filmedAt), instantOf(video.preferredAt));

export const latestFirst = (videos: readonly StudioVideo[]): StudioVideo[] =>
  videos.toSorted(
    (left, right) => topmostMomentOf(right) - topmostMomentOf(left) || right.videoId - left.videoId,
  );

export const videoCoversStep = (video: StudioVideo, step: TimelineRange): boolean => {
  const span = videoSpanOf(video);
  if (!isPlayableVideo(video) || span === null || step.end <= step.start) {
    return false;
  }

  const shared = Math.min(span.end, step.end) - Math.max(span.start, step.start);

  return shared >= (step.end - step.start) * STEP_COVER_SHARE;
};

export const videosForStepOf = (
  videos: readonly StudioVideo[],
  step: TimelineRange,
): StudioVideo[] => latestFirst(videos.filter((video) => videoCoversStep(video, step)));

export const videoForStepOf = (
  videos: readonly StudioVideo[],
  step: TimelineRange,
): StudioVideo | null => videosForStepOf(videos, step)[0] ?? null;

export const canPreferOf = (
  video: StudioVideo,
  videos: readonly StudioVideo[],
  steps: readonly TimelineRange[],
): boolean =>
  steps.some(
    (step) =>
      videoCoversStep(video, step) && videoForStepOf(videos, step)?.videoId !== video.videoId,
  );

export interface TakeGroup {
  part: StudioPart | null;
  range: TimelineRange | null;
  takes: StudioVideo[];
}

export const takeGroupsOf = (
  parts: readonly StudioPart[],
  steps: readonly StudioStep[],
  placed: readonly StudioVideo[],
): TakeGroup[] => {
  const partGroups = parts.map((part) => {
    const range = partRangeOf(part, steps);
    const takes = placed.filter((take) => range !== null && overlapsRange(take, range));

    return { part, range, takes: latestFirst(takes) };
  });
  const loose = placed.filter((take) => !partGroups.some((group) => group.takes.includes(take)));

  return loose.length === 0
    ? partGroups
    : [...partGroups, { part: null, range: null, takes: latestFirst(loose) }];
};
