import type { SpotPath, TimedKeyframe } from '../models/choreography-motion';
import { SWITCH_EASING } from '../models/choreography-motion';
import type { CountMark, TimelineRange } from '../models/music-timeline';
import { KEY_TOLERANCE_SECONDS, samePlace } from '../models/studio-edits';
import type { StepPicture } from './step-pictures';
import { byTime, isNear, poseOf, rewalkedOf, SOFT_EASING, walkOf } from './step-pictures';

export const WALK_COUNTS = 8;
export const COUNTLESS_COUNT_SECONDS = 0.5;

export type WalkEdge = 'start' | 'end';

export type SpotTracks = ReadonlyMap<number, readonly TimedKeyframe[]>;

const NO_TRACKS: SpotTracks = new Map();

const clampedTo = (seconds: number, room: TimelineRange): number =>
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

const isInside = (window: TimelineRange, room: TimelineRange): boolean =>
  window.start >= room.start - KEY_TOLERANCE_SECONDS &&
  window.end <= room.end + KEY_TOLERANCE_SECONDS &&
  isWindow(window);

export const walkInto = (
  paths: readonly SpotPath[],
  picture: StepPicture,
  window: TimelineRange,
): SpotTracks => {
  const room = picture.walkRoom;
  if (room === null || !isInside(window, room)) {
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

const retimedOf = (from: TimelineRange, to: TimelineRange): ((seconds: number) => number) => {
  const scale = (to.end - to.start) / (from.end - from.start);

  return (seconds) => to.start + (seconds - from.start) * scale;
};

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
      const way = path.keyframes
        .filter(
          (keyframe) =>
            keyframe.seconds > walk.start + KEY_TOLERANCE_SECONDS &&
            keyframe.seconds <= walk.end + KEY_TOLERANCE_SECONDS,
        )
        .map((keyframe) => ({ ...keyframe, seconds: retimed(keyframe.seconds) }));

      return [path.spotId, rewalkedOf(path.keyframes, picture, retimed(walk.start), way)] as const;
    }),
  );
};

export const walkRemoved = (paths: readonly SpotPath[], picture: StepPicture): SpotTracks => {
  const room = picture.walkRoom;
  if (room === null) {
    return NO_TRACKS;
  }

  return new Map(
    walksOf(paths, picture).flatMap(({ path }) => {
      const place = poseOf(path.keyframes, picture.at);
      if (place === null) {
        return [];
      }
      const kept = path.keyframes.filter(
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

      return [[path.spotId, [...kept, switched].toSorted(byTime)]] as const;
    }),
  );
};
