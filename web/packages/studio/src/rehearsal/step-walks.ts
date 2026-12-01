import type { SpotPath, TimedKeyframe } from '../models/choreography-motion';
import { SWITCH_EASING } from '../models/choreography-motion';
import type { CountMark, TimelineRange } from '../models/music-timeline';
import { KEY_TOLERANCE_SECONDS, samePlace } from '../models/studio-edits';
import type { PictureStep, StepPicture } from './step-pictures';
import {
  byTime,
  isNear,
  poseOf,
  rewalkedOf,
  SOFT_EASING,
  stepPicturesOf,
  walkOf,
} from './step-pictures';

export const WALK_COUNTS = 8;
export const COUNTLESS_COUNT_SECONDS = 0.5;

export type WalkEdge = 'start' | 'end';

export type Track = readonly TimedKeyframe[];

export type SpotTracks = ReadonlyMap<number, Track>;

export const NO_TRACKS: SpotTracks = new Map();

export const clampedTo = (seconds: number, room: TimelineRange): number =>
  Math.min(room.end, Math.max(room.start, seconds));

export const countsMovedOf = (
  seconds: number,
  counts: number,
  marks: readonly CountMark[],
  room: TimelineRange,
): number => {
  if (marks.length === 0) {
    return clampedTo(seconds + counts * COUNTLESS_COUNT_SECONDS, room);
  }
  if (counts > 0) {
    const after = marks.filter((mark) => mark.seconds > seconds + KEY_TOLERANCE_SECONDS);

    return clampedTo(after[counts - 1]?.seconds ?? room.end, room);
  }
  if (counts < 0) {
    const before = marks.filter((mark) => mark.seconds < seconds - KEY_TOLERANCE_SECONDS);

    return clampedTo(before.at(counts)?.seconds ?? room.start, room);
  }

  return clampedTo(seconds, room);
};

const isWindow = (window: TimelineRange): boolean =>
  window.end - window.start > KEY_TOLERANCE_SECONDS;

interface CountSpan {
  index: number;
  from: CountMark;
  to: CountMark;
}

const countSpanAt = (marks: readonly CountMark[], index: number): CountSpan | null => {
  const at = Math.min(Math.max(index, 0), marks.length - 2);
  const from = marks[at];
  const to = marks[at + 1];

  return from === undefined || to === undefined || to.seconds <= from.seconds
    ? null
    : { index: at, from, to };
};

export const countsAtOf = (seconds: number, marks: readonly CountMark[]): number => {
  const span = countSpanAt(
    marks,
    marks.findLastIndex((mark) => mark.seconds <= seconds),
  );

  return span === null
    ? seconds / COUNTLESS_COUNT_SECONDS
    : span.index + (seconds - span.from.seconds) / (span.to.seconds - span.from.seconds);
};

export const secondsAtCountsOf = (counts: number, marks: readonly CountMark[]): number => {
  const span = countSpanAt(marks, Math.floor(counts));

  return span === null
    ? counts * COUNTLESS_COUNT_SECONDS
    : span.from.seconds + (counts - span.index) * (span.to.seconds - span.from.seconds);
};

const snappedTo = (seconds: number, target: number): number =>
  isNear(seconds, target) ? target : seconds;

export const fittedWindowOf = (
  window: TimelineRange,
  pictureAt: number,
  room: TimelineRange,
  marks: readonly CountMark[],
): TimelineRange => {
  const countsAfter = countsAtOf(pictureAt, marks) - countsAtOf(window.end, marks);
  const counts = countsAtOf(window.end, marks) - countsAtOf(window.start, marks);
  const wantedEnd = clampedTo(
    secondsAtCountsOf(countsAtOf(room.end, marks) - countsAfter, marks),
    room,
  );
  const end = snappedTo(
    wantedEnd > room.start + KEY_TOLERANCE_SECONDS ? wantedEnd : room.end,
    window.end,
  );
  const start = clampedTo(secondsAtCountsOf(countsAtOf(end, marks) - counts, marks), room);

  return { start: snappedTo(start, window.start), end };
};

export const defaultWalkWindowOf = (
  picture: StepPicture,
  marks: readonly CountMark[],
): TimelineRange | null => {
  const room = picture.walkRoom;
  if (room === null) {
    return null;
  }

  const window = {
    start: countsMovedOf(picture.at, -WALK_COUNTS, marks, room),
    end: picture.at,
  };

  return isWindow(window) ? window : null;
};

interface SpotWalk {
  path: SpotPath;
  walk: TimelineRange;
}

const walksOf = (paths: readonly SpotPath[], picture: StepPicture): SpotWalk[] =>
  paths.flatMap((path) => {
    const walk = walkOf(path.keyframes, picture);

    return walk === null ? [] : [{ path, walk }];
  });

const windowOfWalks = (walks: readonly SpotWalk[]): TimelineRange | null =>
  walks.length === 0
    ? null
    : {
        start: Math.min(...walks.map(({ walk }) => walk.start)),
        end: Math.max(...walks.map(({ walk }) => walk.end)),
      };

export const walkWindowOf = (
  paths: readonly SpotPath[],
  picture: StepPicture,
): TimelineRange | null => windowOfWalks(walksOf(paths, picture));

export interface StepWalk {
  stepId: number | null;
  window: TimelineRange;
}

export const stepWalksOf = (
  paths: readonly SpotPath[],
  steps: readonly PictureStep[],
): StepWalk[] =>
  stepPicturesOf(steps).flatMap((picture) => {
    const window = walkWindowOf(paths, picture);

    return window === null ? [] : [{ stepId: picture.stepId, window }];
  });

const changedOf = (
  paths: readonly SpotPath[],
  change: (path: SpotPath) => readonly TimedKeyframe[] | null,
): SpotTracks =>
  new Map(
    paths.flatMap((path) => {
      const track = change(path);

      return track === null ? [] : [[path.spotId, track] as const];
    }),
  );

export const isInsideRoom = (window: TimelineRange, room: TimelineRange): boolean =>
  window.start >= room.start - KEY_TOLERANCE_SECONDS &&
  window.end <= room.end + KEY_TOLERANCE_SECONDS &&
  isWindow(window);

export const walkInto = (
  paths: readonly SpotPath[],
  picture: StepPicture,
  window: TimelineRange,
): SpotTracks => {
  const room = picture.walkRoom;
  if (room === null || !isInsideRoom(window, room)) {
    return NO_TRACKS;
  }

  return changedOf(paths, ({ keyframes }) => {
    const held = poseOf(keyframes, room.start);
    const place = poseOf(keyframes, picture.at);
    if (
      held === null ||
      place === null ||
      walkOf(keyframes, picture) !== null ||
      samePlace(held.position, place.position)
    ) {
      return null;
    }

    return rewalkedOf(keyframes, picture, window.start, [
      {
        seconds: window.end,
        position: place.position,
        bend: null,
        easing: SOFT_EASING,
        facingDegrees: place.facingDegrees,
      },
    ]);
  });
};

const movedWindowOf = (
  window: TimelineRange,
  room: TimelineRange,
  edge: WalkEdge,
  counts: number,
  marks: readonly CountMark[],
): TimelineRange =>
  edge === 'start'
    ? { start: countsMovedOf(window.start, counts, marks, room), end: window.end }
    : { start: window.start, end: countsMovedOf(window.end, counts, marks, room) };

export const retimedOf = (
  from: TimelineRange,
  to: TimelineRange,
): ((seconds: number) => number) => {
  const span = from.end - from.start;
  if (span <= KEY_TOLERANCE_SECONDS) {
    return () => to.end;
  }

  const scale = (to.end - to.start) / span;

  return (seconds) => to.start + (seconds - from.start) * scale;
};

export const wayOf = (
  keyframes: readonly TimedKeyframe[],
  walk: TimelineRange,
): readonly TimedKeyframe[] =>
  keyframes.filter(
    (keyframe) =>
      keyframe.seconds > walk.start + KEY_TOLERANCE_SECONDS &&
      keyframe.seconds <= walk.end + KEY_TOLERANCE_SECONDS,
  );

export const walkWindowMoved = (
  paths: readonly SpotPath[],
  picture: StepPicture,
  edge: WalkEdge,
  counts: number,
  marks: readonly CountMark[],
): SpotTracks => {
  const room = picture.walkRoom;
  const walks = walksOf(paths, picture);
  const window = windowOfWalks(walks);
  if (room === null || window === null) {
    return NO_TRACKS;
  }

  const moved = movedWindowOf(window, room, edge, counts, marks);
  if (!isWindow(moved) || (isNear(moved.start, window.start) && isNear(moved.end, window.end))) {
    return NO_TRACKS;
  }

  const retimed = retimedOf(window, moved);

  return new Map(
    walks.map(({ path, walk }) => {
      const way = wayOf(path.keyframes, walk).map((keyframe) => ({
        ...keyframe,
        seconds: retimed(keyframe.seconds),
      }));

      return [path.spotId, rewalkedOf(path.keyframes, picture, retimed(walk.start), way)] as const;
    }),
  );
};

export const switchedTrackOf = (
  keyframes: readonly TimedKeyframe[],
  picture: StepPicture,
): readonly TimedKeyframe[] => {
  const room = picture.walkRoom;
  const place = poseOf(keyframes, picture.at);
  if (room === null || place === null || walkOf(keyframes, picture) === null) {
    return keyframes;
  }

  const kept = keyframes.filter(
    (keyframe) =>
      keyframe.seconds <= room.start + KEY_TOLERANCE_SECONDS ||
      keyframe.seconds > picture.at + KEY_TOLERANCE_SECONDS,
  );
  const switched: TimedKeyframe = {
    seconds: picture.at,
    position: place.position,
    bend: null,
    easing: SWITCH_EASING,
    facingDegrees: place.facingDegrees,
  };

  return [...kept, switched].toSorted(byTime);
};

export const walkRemoved = (paths: readonly SpotPath[], picture: StepPicture): SpotTracks =>
  changedOf(paths, ({ keyframes }) => {
    const switched = switchedTrackOf(keyframes, picture);

    return switched === keyframes ? null : switched;
  });

export type SpotExit =
  | { kind: 'walks'; window: TimelineRange }
  | { kind: 'switches' }
  | { kind: 'stays' };

const STAYS: SpotExit = { kind: 'stays' };
const SWITCHES: SpotExit = { kind: 'switches' };

export const spotExitOf = (keyframes: readonly TimedKeyframe[], next: StepPicture): SpotExit => {
  const walk = walkOf(keyframes, next);
  if (walk !== null) {
    return { kind: 'walks', window: walk };
  }

  const room = next.walkRoom;
  const from = room === null ? null : poseOf(keyframes, room.start);
  const to = poseOf(keyframes, next.at);

  return from === null || to === null || samePlace(from.position, to.position) ? STAYS : SWITCHES;
};
