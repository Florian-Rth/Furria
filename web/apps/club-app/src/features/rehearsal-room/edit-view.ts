import type { CentreTarget } from '@furria/studio/centre-targets';
import type { MusicSegment, TimedStudioStep, TimelineRange } from '@furria/studio/music-timeline';
import { isStepOnTimeline, musicSegmentsOf, segmentKeyOf } from '@furria/studio/music-timeline';
import { croppedStepsOf } from '@furria/studio/song-crop';
import { unnamedStepNameOf } from '@furria/studio/step-names';
import { songNameOf } from '@furria/studio/studio-copy';
import type { Studio, StudioSong, StudioStep, StudioVideo } from '@furria/studio/studio-schemas';
import { TIMELINE_LANE } from '@furria/studio/studio-timeline-layers';
import type { TimelineBlock, TimelineRegion, TimelineStep } from '@furria/studio/Timeline';
import { songMetaTextOf, VIDEO_TITLE } from './edit-copy';

export interface ChainSong {
  song: StudioSong;
  segment: MusicSegment;
  number: number;
  name: string;
  meta: string;
}

export const STEP_NAME_MAX_LENGTH = 80;

const SONG_TARGET_PREFIX = 'song:';

const songStepCountOf = (studio: Studio, segment: MusicSegment): number =>
  croppedStepsOf(segment, studio.steps).filter((step) => step.startSeconds !== null).length;

export const chainSongsOf = (studio: Studio): ChainSong[] =>
  musicSegmentsOf(studio).flatMap((segment, index) => {
    const song = studio.songs.find((candidate) => candidate.songId === segment.songId);

    return song === undefined
      ? []
      : [
          {
            song,
            segment,
            number: index + 1,
            name: songNameOf(song.fileName),
            meta: songMetaTextOf(
              segment.timelineEnd - segment.timelineStart,
              songStepCountOf(studio, segment),
            ),
          },
        ];
  });

export const chainSongAt = (chain: readonly ChainSong[], seconds: number): ChainSong | null =>
  chain.find(
    (chainSong, index) =>
      seconds >= chainSong.segment.timelineStart &&
      (seconds < chainSong.segment.timelineEnd ||
        (index === chain.length - 1 && seconds <= chainSong.segment.timelineEnd)),
  ) ?? null;

export const songRegionsOf = (
  songs: readonly ChainSong[],
  selectedSongId: number | null,
): TimelineRegion[] =>
  songs.map((chainSong) => ({
    key: segmentKeyOf(chainSong.segment),
    range: { start: chainSong.segment.timelineStart, end: chainSong.segment.timelineEnd },
    number: chainSong.number,
    name: chainSong.name,
    meta: chainSong.meta,
    selected: chainSong.song.songId === selectedSongId,
  }));

export const songTargetsOf = (songs: readonly ChainSong[]): CentreTarget[] =>
  songs.map((chainSong) => ({
    key: `${SONG_TARGET_PREFIX}${chainSong.song.songId}`,
    seconds: chainSong.segment.timelineStart,
    until: chainSong.segment.timelineEnd,
    lane: TIMELINE_LANE.wave,
    movable: false,
    tappable: true,
    snaps: false,
  }));

export const songIdOfTarget = (key: string): number | null => {
  if (!key.startsWith(SONG_TARGET_PREFIX)) {
    return null;
  }

  const songId = Number(key.slice(SONG_TARGET_PREFIX.length));

  return Number.isInteger(songId) ? songId : null;
};

const isPlaced = (
  video: StudioVideo,
): video is StudioVideo & { startSeconds: number; durationSeconds: number } =>
  video.placement === 'onTimeline' && video.startSeconds !== null && video.durationSeconds !== null;

const VIDEO_DATE = new Intl.DateTimeFormat('de-DE', {
  day: '2-digit',
  month: '2-digit',
  timeZone: 'Europe/Berlin',
});

export const videoBlocksOf = (
  videos: readonly StudioVideo[],
  seek: (seconds: number) => void,
): TimelineBlock[] =>
  videos.filter(isPlaced).map((video) => {
    const title = video.name ?? VIDEO_TITLE;

    return {
      key: String(video.videoId),
      range: { start: video.startSeconds, end: video.startSeconds + video.durationSeconds },
      lead: null,
      title,
      meta: VIDEO_DATE.format(new Date(video.filmedAt)),
      selected: false,
      current: false,
      label: title,
      onPress: () => {
        seek(video.startSeconds);
      },
    };
  });

export const lineStepsOf = (steps: readonly StudioStep[]): TimedStudioStep[] =>
  steps.filter(isStepOnTimeline);

export const checkedRowsOf = (
  rows: readonly TimelineStep[],
  steps: readonly StudioStep[],
): TimelineStep[] => {
  const flagged = new Map(steps.map((step) => [step.stepId, step]));

  return rows.map((row) => {
    const step = flagged.get(row.key);

    return {
      ...row,
      checkStart: step?.startNeedsCheck === true,
      checkEnd: step?.endNeedsCheck === true,
    };
  });
};

export interface DraftSpan {
  key: number;
  number: number;
  range: TimelineRange;
}

export const draftRowsOf = (
  rows: readonly TimelineStep[],
  spans: readonly DraftSpan[],
): TimelineStep[] =>
  [
    ...rows,
    ...spans.map(
      (span): TimelineStep => ({
        key: span.key,
        number: span.number,
        name: unnamedStepNameOf(span.number),
        label: unnamedStepNameOf(span.number),
        range: span.range,
        movement: false,
        video: false,
      }),
    ),
  ].sort((left, right) => (left.range?.start ?? 0) - (right.range?.start ?? 0));

export type EditorTools =
  | { kind: 'song'; selected: ChainSong }
  | { kind: 'step'; step: TimedStudioStep }
  | { kind: 'line' };

export const editorToolsOf = (selected: ChainSong | null, step: StudioStep | null): EditorTools => {
  if (selected !== null) {
    return { kind: 'song', selected };
  }

  return step !== null && isStepOnTimeline(step) ? { kind: 'step', step } : { kind: 'line' };
};

export const stepsBeforeOf = (steps: readonly TimedStudioStep[], seconds: number): number =>
  steps.filter((step) => step.startSeconds < seconds).length;
