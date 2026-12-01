import type { MusicSegment } from '../models/music-timeline';

export interface LineMoment {
  songId: number | null;
  mediaItemId: number | null;
  fileSeconds: number;
  seconds: number;
}

const holds = (segment: MusicSegment, fileSeconds: number): boolean =>
  fileSeconds >= segment.sourceStart && fileSeconds < segment.sourceEnd;

export const lineMomentOf = (segments: readonly MusicSegment[], seconds: number): LineMoment => {
  const segment =
    segments.find((candidate) => seconds < candidate.timelineEnd) ?? segments.at(-1) ?? null;

  return segment === null
    ? { songId: null, mediaItemId: null, fileSeconds: seconds, seconds }
    : {
        songId: segment.songId,
        mediaItemId: segment.mediaItemId,
        fileSeconds: segment.sourceStart + (seconds - segment.timelineStart),
        seconds,
      };
};

const onSegmentOf = (segment: MusicSegment, fileSeconds: number): number =>
  segment.timelineStart +
  Math.min(segment.sourceEnd, Math.max(segment.sourceStart, fileSeconds)) -
  segment.sourceStart;

export const lineSecondsOf = (
  segments: readonly MusicSegment[],
  length: number,
  moment: LineMoment,
): number => {
  const sameSong = segments.find((segment) => segment.songId === moment.songId) ?? null;
  const holding =
    (sameSong !== null && holds(sameSong, moment.fileSeconds) ? sameSong : null) ??
    segments.find(
      (segment) => segment.mediaItemId === moment.mediaItemId && holds(segment, moment.fileSeconds),
    ) ??
    sameSong;

  return holding === null
    ? Math.min(length, Math.max(0, moment.seconds))
    : onSegmentOf(holding, moment.fileSeconds);
};
