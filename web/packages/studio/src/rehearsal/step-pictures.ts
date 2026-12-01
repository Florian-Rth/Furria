import type {
  KeyframeEasing,
  SpotPath,
  SpotPose,
  StagePoint,
  TimedKeyframe,
} from '../models/choreography-motion';
import { poseAt, SWITCH_EASING, walksBetween } from '../models/choreography-motion';
import type { MusicSegment, TimelineRange } from '../models/music-timeline';
import { KEY_TOLERANCE_SECONDS, samePlace } from '../models/studio-edits';
import type { StageSize } from '../models/studio-formation';
import { anchoredTrackOf, formationAt } from '../models/studio-formation';
import type { Keyframe } from '../models/studio-schemas';

export const SOFT_EASING: KeyframeEasing = 'easeInOut';
export const HOLD_EASING: KeyframeEasing = 'linear';
const TRACK_SPOT = 0;

export interface StepPicture {
  stepId: number | null;
  at: number;
  walkRoom: TimelineRange | null;
}

export interface PictureStep {
  stepId: number;
  range: TimelineRange;
}

export type PictureMoves = ReadonlyMap<number, StagePoint>;

export const isNear = (left: number, right: number): boolean =>
  Math.abs(left - right) <= KEY_TOLERANCE_SECONDS;

export const byTime = (left: TimedKeyframe, right: TimedKeyframe): number =>
  left.seconds - right.seconds;

const stepsInTimeOf = (steps: readonly PictureStep[]): PictureStep[] =>
  steps.toSorted((left, right) => left.range.start - right.range.start);

export const stepPicturesOf = (steps: readonly PictureStep[]): StepPicture[] => {
  const ordered = stepsInTimeOf(steps);
  const last = ordered.at(-1);

  return last === undefined
    ? []
    : [
        ...ordered.map((step, index) => {
          const before = ordered[index - 1];

          return {
            stepId: step.stepId,
            at: step.range.start,
            walkRoom:
              before === undefined ? null : { start: before.range.start, end: step.range.start },
          };
        }),
        { stepId: null, at: last.range.end, walkRoom: { ...last.range } },
      ];
};

export const poseOf = (keyframes: readonly TimedKeyframe[], seconds: number): SpotPose | null =>
  poseAt({ spotId: TRACK_SPOT, keyframes }, seconds);

const isInRoom = (seconds: number, room: TimelineRange): boolean =>
  seconds > room.start + KEY_TOLERANCE_SECONDS && seconds <= room.end + KEY_TOLERANCE_SECONDS;

export const movesInto = (keyframes: readonly TimedKeyframe[], index: number): boolean => {
  const keyframe = keyframes[index];
  const before = keyframes[index - 1];

  return keyframe !== undefined && before !== undefined && walksBetween(before, keyframe);
};

export const walkOf = (
  keyframes: readonly TimedKeyframe[],
  picture: StepPicture,
): TimelineRange | null => {
  const room = picture.walkRoom;
  if (room === null) {
    return null;
  }

  const moving = keyframes.flatMap((keyframe, index) =>
    isInRoom(keyframe.seconds, room) && movesInto(keyframes, index) ? [index] : [],
  );
  const first = moving[0];
  const last = keyframes[moving.at(-1) ?? -1];

  return first === undefined || last === undefined
    ? null
    : {
        start: Math.max(room.start, keyframes[first - 1]?.seconds ?? room.start),
        end: last.seconds,
      };
};

export const pinnedAtOf = (
  keyframes: readonly TimedKeyframe[],
  seconds: number,
  easing: KeyframeEasing = HOLD_EASING,
): TimedKeyframe[] => {
  if (keyframes.some((keyframe) => isNear(keyframe.seconds, seconds))) {
    return [...keyframes];
  }

  const pose = poseOf(keyframes, seconds);

  return pose === null
    ? [...keyframes]
    : [
        ...keyframes,
        {
          seconds,
          position: pose.position,
          bend: null,
          easing,
          facingDegrees: pose.facingDegrees,
        },
      ].toSorted(byTime);
};

export const walkEasingOf = (moving: readonly boolean[], index: number): KeyframeEasing => {
  if (moving[index] !== true) {
    return HOLD_EASING;
  }

  const startsAtRest = moving[index - 1] !== true;
  const stopsAtRest = moving[index + 1] !== true;

  if (startsAtRest && stopsAtRest) {
    return SOFT_EASING;
  }
  if (startsAtRest) {
    return 'easeIn';
  }

  return stopsAtRest ? 'easeOut' : 'linear';
};

const easedWalkOf = (keyframes: readonly TimedKeyframe[], walk: TimelineRange): TimedKeyframe[] => {
  const inWalk = (keyframe: TimedKeyframe): boolean =>
    keyframe.seconds > walk.start + KEY_TOLERANCE_SECONDS &&
    keyframe.seconds <= walk.end + KEY_TOLERANCE_SECONDS;
  const firstIndex = keyframes.findIndex(inWalk);
  const walking = keyframes.flatMap((keyframe, index) =>
    inWalk(keyframe) ? [movesInto(keyframes, index)] : [],
  );

  return keyframes.map((keyframe, index) =>
    inWalk(keyframe)
      ? { ...keyframe, easing: walkEasingOf(walking, index - firstIndex) }
      : keyframe,
  );
};

const switchEasingOf = (picture: StepPicture): KeyframeEasing =>
  picture.walkRoom === null ? HOLD_EASING : SWITCH_EASING;

const switchedAtOf = (
  keyframes: readonly TimedKeyframe[],
  picture: StepPicture,
  place: StagePoint,
): TimedKeyframe[] => {
  const easing = switchEasingOf(picture);
  const existing = keyframes.find((keyframe) => isNear(keyframe.seconds, picture.at));

  if (existing !== undefined) {
    return keyframes.map((keyframe) =>
      keyframe === existing ? { ...keyframe, position: place, bend: null, easing } : keyframe,
    );
  }

  return [
    ...keyframes,
    {
      seconds: picture.at,
      position: place,
      bend: null,
      easing,
      facingDegrees: poseOf(keyframes, picture.at)?.facingDegrees ?? null,
    },
  ].toSorted(byTime);
};

const arrivedAtOf = (
  keyframes: readonly TimedKeyframe[],
  picture: StepPicture,
  walk: TimelineRange,
  place: StagePoint,
): TimedKeyframe[] => {
  const held = pinnedAtOf(keyframes, picture.at).map((keyframe) => {
    if (isNear(keyframe.seconds, walk.end)) {
      return { ...keyframe, position: place };
    }

    return keyframe.seconds > walk.end && keyframe.seconds <= picture.at + KEY_TOLERANCE_SECONDS
      ? { ...keyframe, position: place, bend: null, easing: HOLD_EASING }
      : keyframe;
  });

  return easedWalkOf(held, walk);
};

export type HoldKind = 'place' | 'facing';

export interface HoldEnd {
  seconds: number;
  pinned: boolean;
}

const holdsOn = (kind: HoldKind, keyframe: TimedKeyframe, start: SpotPose): boolean =>
  kind === 'place'
    ? samePlace(keyframe.position, start.position)
    : keyframe.facingDegrees === start.facingDegrees;

const ownChangeOf = (
  keyframes: readonly TimedKeyframe[],
  room: TimelineRange,
  kind: HoldKind,
): HoldEnd | null => {
  const held = poseOf(keyframes, room.start);
  const index = keyframes.findIndex(
    (keyframe, position) =>
      isInRoom(keyframe.seconds, room) &&
      (position === 0 || held === null || !holdsOn(kind, keyframe, held)),
  );
  const change = keyframes[index];

  if (change === undefined) {
    return null;
  }

  return change.easing === SWITCH_EASING
    ? { seconds: change.seconds, pinned: false }
    : {
        seconds: Math.max(room.start, keyframes[index - 1]?.seconds ?? room.start),
        pinned: true,
      };
};

export const holdEndOf = (
  keyframes: readonly TimedKeyframe[],
  picture: StepPicture,
  steps: readonly PictureStep[],
  kind: HoldKind,
): HoldEnd | null => {
  for (const later of stepPicturesOf(steps)) {
    const room = later.walkRoom;
    if (room !== null && later.at > picture.at + KEY_TOLERANCE_SECONDS) {
      const change = ownChangeOf(keyframes, room, kind);
      if (change !== null) {
        return change;
      }
    }
  }

  return null;
};

const isHeld = (seconds: number, picture: StepPicture, holdEnd: HoldEnd | null): boolean => {
  const beforeDance = picture.walkRoom === null && seconds < picture.at - KEY_TOLERANCE_SECONDS;
  const beforeHoldEnd =
    holdEnd === null ||
    (holdEnd.pinned
      ? seconds <= holdEnd.seconds + KEY_TOLERANCE_SECONDS
      : seconds < holdEnd.seconds - KEY_TOLERANCE_SECONDS);

  return beforeDance || (seconds > picture.at + KEY_TOLERANCE_SECONDS && beforeHoldEnd);
};

export type KeyChange = (keyframe: TimedKeyframe) => TimedKeyframe;

export const holdsChangedOf = (
  keyframes: readonly TimedKeyframe[],
  picture: StepPicture,
  holdEnd: HoldEnd | null,
  change: KeyChange,
): TimedKeyframe[] => {
  const changed = keyframes.map((keyframe) =>
    isHeld(keyframe.seconds, picture, holdEnd) ? change(keyframe) : keyframe,
  );

  if (
    holdEnd === null ||
    !holdEnd.pinned ||
    holdEnd.seconds <= picture.at + KEY_TOLERANCE_SECONDS ||
    changed.some((keyframe) => isNear(keyframe.seconds, holdEnd.seconds))
  ) {
    return changed;
  }

  const pose = poseOf(keyframes, holdEnd.seconds);

  return pose === null
    ? changed
    : [
        ...changed,
        change({
          seconds: holdEnd.seconds,
          position: pose.position,
          bend: null,
          easing: HOLD_EASING,
          facingDegrees: pose.facingDegrees,
        }),
      ].toSorted(byTime);
};

export const pictureTrackOf = (
  keyframes: readonly TimedKeyframe[],
  picture: StepPicture,
  steps: readonly PictureStep[],
  place: StagePoint,
): TimedKeyframe[] => {
  const holdEnd = holdEndOf(keyframes, picture, steps, 'place');
  const walk = walkOf(keyframes, picture);
  const placed =
    walk === null
      ? switchedAtOf(keyframes, picture, place)
      : arrivedAtOf(keyframes, picture, walk, place);

  return holdsChangedOf(placed, picture, holdEnd, (keyframe) => ({
    ...keyframe,
    position: place,
    bend: null,
  }));
};

export const rewalkedOf = (
  keyframes: readonly TimedKeyframe[],
  picture: StepPicture,
  from: number,
  way: readonly TimedKeyframe[],
): TimedKeyframe[] => {
  const room = picture.walkRoom;
  const held = room === null ? null : poseOf(keyframes, room.start);
  const arrival = way.at(-1);

  if (room === null || held === null || arrival === undefined) {
    return [...keyframes];
  }

  const kept = keyframes.filter(
    (keyframe) =>
      keyframe.seconds <= room.start + KEY_TOLERANCE_SECONDS ||
      keyframe.seconds > picture.at + KEY_TOLERANCE_SECONDS,
  );
  const pin: TimedKeyframe[] = kept.some((keyframe) => isNear(keyframe.seconds, from))
    ? []
    : [
        {
          seconds: from,
          position: held.position,
          bend: null,
          easing: HOLD_EASING,
          facingDegrees: held.facingDegrees,
        },
      ];
  const hold: TimedKeyframe[] = isNear(arrival.seconds, picture.at)
    ? []
    : [
        {
          seconds: picture.at,
          position: arrival.position,
          bend: null,
          easing: HOLD_EASING,
          facingDegrees: arrival.facingDegrees,
        },
      ];

  return [...kept, ...pin, ...way, ...hold].toSorted(byTime);
};

export interface StoredTrack {
  spotId: number;
  keyframes: readonly Keyframe[];
}

export interface PictureMusic {
  segments: readonly MusicSegment[];
  stage: StageSize;
}

const danceEndOf = (steps: readonly PictureStep[]): number[] => {
  const end = stepPicturesOf(steps).at(-1);

  return end === undefined ? [] : [end.at];
};

export const anchoredTracksOf = (
  stored: readonly StoredTrack[],
  steps: readonly PictureStep[],
  music: PictureMusic,
  tracks: ReadonlyMap<number, readonly TimedKeyframe[]>,
): Record<number, Keyframe[]> => {
  const danceEnd = danceEndOf(steps);

  return Object.fromEntries(
    [...tracks].map(([spotId, keyframes]) => [
      spotId,
      anchoredTrackOf(
        stored.find((track) => track.spotId === spotId)?.keyframes ?? [],
        keyframes,
        music.segments,
        music.stage,
        danceEnd,
      ),
    ]),
  );
};

export const pathKeyframesOf = (
  paths: readonly SpotPath[],
  spotId: number,
): readonly TimedKeyframe[] => paths.find((path) => path.spotId === spotId)?.keyframes ?? [];

export const pictureTracksOf = (
  stored: readonly StoredTrack[],
  paths: readonly SpotPath[],
  picture: StepPicture,
  steps: readonly PictureStep[],
  moves: PictureMoves,
  music: PictureMusic,
): Record<number, Keyframe[]> =>
  anchoredTracksOf(
    stored,
    steps,
    music,
    new Map(
      [...moves].map(([spotId, place]) => [
        spotId,
        pictureTrackOf(pathKeyframesOf(paths, spotId), picture, steps, place),
      ]),
    ),
  );

const NO_FORMATION: ReadonlyMap<number, StagePoint> = new Map();

export const pictureFormationOf = (
  paths: readonly SpotPath[],
  picture: StepPicture,
): ReadonlyMap<number, StagePoint> => formationAt(paths, picture.at);

export const wayStartFormationOf = (
  paths: readonly SpotPath[],
  picture: StepPicture,
): ReadonlyMap<number, StagePoint> =>
  picture.walkRoom === null ? NO_FORMATION : formationAt(paths, picture.walkRoom.start);

export const pointsOfSpots = (
  points: ReadonlyMap<number, StagePoint>,
  spotIds: readonly number[],
): Map<number, StagePoint> =>
  new Map(
    spotIds.flatMap((spotId) => {
      const point = points.get(spotId);

      return point === undefined ? [] : [[spotId, point] as const];
    }),
  );
