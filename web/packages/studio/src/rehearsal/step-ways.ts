import type { KeyframeEasing, StagePoint, TimedKeyframe } from '../models/choreography-motion';
import { facingOnMove, pointOnMove } from '../models/choreography-motion';
import { KEY_TOLERANCE_SECONDS, snappedToGrid } from '../models/studio-edits';
import { STRAIGHT_METRES } from '../models/studio-movement';
import type { PictureStep, StepPicture } from './step-pictures';
import {
  byTime,
  HOLD_EASING,
  holdEndOf,
  holdsChangedOf,
  isNear,
  pictureTrackOf,
  pinnedAtOf,
  poseOf,
  SOFT_EASING,
} from './step-pictures';

const FIT_METRES = 0.15;
const REST_METRES = 0.05;
const HALF = 0.5;

export interface WaySample {
  seconds: number;
  point: StagePoint;
}

interface WayKey {
  seconds: number;
  position: StagePoint;
  bend: StagePoint | null;
}

interface Segment {
  bend: StagePoint | null;
  worst: number | null;
}

const distanceOf = (left: StagePoint, right: StagePoint): number =>
  Math.hypot(left.rightMetres - right.rightMetres, left.backMetres - right.backMetres);

const between = (from: StagePoint, to: StagePoint, share: number): StagePoint => ({
  rightMetres: from.rightMetres + (to.rightMetres - from.rightMetres) * share,
  backMetres: from.backMetres + (to.backMetres - from.backMetres) * share,
});

const drawnPointAt = (samples: readonly WaySample[], seconds: number): StagePoint | null => {
  const next = samples.findIndex((sample) => sample.seconds >= seconds);
  const after = samples[next];
  const before = samples[next - 1];

  if (after === undefined) {
    return samples.at(-1)?.point ?? null;
  }
  if (before === undefined || after.seconds === before.seconds) {
    return after.point;
  }

  return between(
    before.point,
    after.point,
    (seconds - before.seconds) / (after.seconds - before.seconds),
  );
};

const segmentOf = (samples: readonly WaySample[], first: number, last: number): Segment => {
  const from = samples[first];
  const to = samples[last];

  if (from === undefined || to === undefined) {
    return { bend: null, worst: null };
  }

  const inside = samples.slice(first, last + 1);
  const middle = drawnPointAt(inside, (from.seconds + to.seconds) * HALF) ?? from.point;
  const bend =
    distanceOf(middle, between(from.point, to.point, HALF)) < STRAIGHT_METRES ? null : middle;
  let worst: number | null = null;
  let error = FIT_METRES;

  for (let index = first + 1; index < last; index += 1) {
    const sample = samples[index];
    if (sample !== undefined) {
      const progress = (sample.seconds - from.seconds) / (to.seconds - from.seconds);
      const miss = distanceOf(sample.point, pointOnMove(from.point, to.point, bend, progress));
      if (miss > error) {
        error = miss;
        worst = index;
      }
    }
  }

  return { bend, worst };
};

const fittedKeysOf = (samples: readonly WaySample[], first: number, last: number): WayKey[] => {
  const segment = segmentOf(samples, first, last);
  const to = samples[last];

  if (segment.worst === null) {
    return to === undefined
      ? []
      : [{ seconds: to.seconds, position: to.point, bend: segment.bend }];
  }

  return [
    ...fittedKeysOf(samples, first, segment.worst),
    ...fittedKeysOf(samples, segment.worst, last),
  ];
};

const isRest = (from: StagePoint, key: WayKey): boolean =>
  key.bend === null && distanceOf(from, key.position) <= REST_METRES;

const restingKeysOf = (start: StagePoint, keys: readonly WayKey[]): WayKey[] => {
  const kept: WayKey[] = [];

  for (const key of keys) {
    const previous = kept.at(-1);
    const from = previous?.position ?? start;
    const beforeFrom = kept.at(-2)?.position ?? start;

    if (!isRest(from, key)) {
      kept.push(key);
    } else if (previous !== undefined && isRest(beforeFrom, previous)) {
      kept.splice(-1, 1, { ...key, position: from });
    } else {
      kept.push({ ...key, position: from });
    }
  }

  return kept;
};

const movesOf = (start: StagePoint, keys: readonly WayKey[]): boolean[] =>
  keys.map(
    (key, index) =>
      key.bend !== null || distanceOf(keys[index - 1]?.position ?? start, key.position) > 0,
  );

const easingOf = (moving: readonly boolean[], index: number): KeyframeEasing => {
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

const ownSamplesOf = (
  samples: readonly WaySample[],
  wayStart: number,
  at: number,
  start: StagePoint,
): WaySample[] => {
  const inStep = samples
    .filter((sample) => sample.seconds > wayStart + KEY_TOLERANCE_SECONDS)
    .map((sample) => ({ ...sample, seconds: Math.min(at, sample.seconds) }))
    .toSorted((left, right) => left.seconds - right.seconds);
  const latest = inStep.filter(
    (sample, index) => !isNear(sample.seconds, inStep[index + 1]?.seconds ?? Number.NaN),
  );

  return [{ seconds: wayStart, point: start }, ...latest];
};

const arrivalOf = (point: StagePoint): StagePoint => ({
  rightMetres: snappedToGrid(point.rightMetres),
  backMetres: snappedToGrid(point.backMetres),
});

export const drawnTrackOf = (
  keyframes: readonly TimedKeyframe[],
  picture: StepPicture,
  steps: readonly PictureStep[],
  samples: readonly WaySample[],
): TimedKeyframe[] => {
  const { wayStart, at } = picture;
  const start = wayStart === null ? null : poseOf(keyframes, wayStart);

  if (wayStart === null || start === null || at <= wayStart) {
    return [...keyframes];
  }

  const drawn = ownSamplesOf(samples, wayStart, at, start.position);
  const last = drawn.at(-1);
  const moved = drawn.some((sample) => distanceOf(sample.point, start.position) > REST_METRES);

  if (last === undefined || drawn.length < 2 || !moved) {
    return [...keyframes];
  }

  const arrival = arrivalOf(last.point);
  const placed = pictureTrackOf(keyframes, picture, steps, arrival);
  const endFacing = placed.find((keyframe) => isNear(keyframe.seconds, at))?.facingDegrees ?? null;
  const fitted = restingKeysOf(
    start.position,
    fittedKeysOf([...drawn.slice(0, -1), { ...last, point: arrival }], 0, drawn.length - 1),
  );
  const moving = movesOf(start.position, fitted);
  const way: TimedKeyframe[] = fitted.map((key, index) => ({
    seconds: key.seconds,
    position: key.position,
    bend: key.bend,
    easing: easingOf(moving, index),
    facingDegrees: isNear(key.seconds, at)
      ? endFacing
      : facingOnMove(start.facingDegrees, endFacing, (key.seconds - wayStart) / (at - wayStart)),
  }));
  const arrived = way.at(-1);
  const held: TimedKeyframe[] =
    arrived === undefined || isNear(arrived.seconds, at)
      ? []
      : [
          {
            seconds: at,
            position: arrival,
            bend: null,
            easing: HOLD_EASING,
            facingDegrees: endFacing,
          },
        ];

  return [
    ...placed.filter(
      (keyframe) =>
        keyframe.seconds <= wayStart + KEY_TOLERANCE_SECONDS ||
        keyframe.seconds > at + KEY_TOLERANCE_SECONDS,
    ),
    ...way,
    ...held,
  ].toSorted(byTime);
};

export const straightTrackOf = (
  keyframes: readonly TimedKeyframe[],
  picture: StepPicture,
  steps: readonly PictureStep[],
): TimedKeyframe[] => {
  const end = poseOf(keyframes, picture.at);

  if (picture.wayStart === null || end === null) {
    return [...keyframes];
  }

  return pictureTrackOf(keyframes, picture, steps, end.position).map((keyframe) =>
    isNear(keyframe.seconds, picture.at) ? { ...keyframe, easing: SOFT_EASING } : keyframe,
  );
};

export const isStraightWayOf = (
  keyframes: readonly TimedKeyframe[],
  picture: StepPicture,
): boolean => {
  const { wayStart, at } = picture;

  return (
    wayStart === null ||
    keyframes.every(
      (keyframe) =>
        keyframe.seconds <= wayStart + KEY_TOLERANCE_SECONDS ||
        keyframe.seconds > at + KEY_TOLERANCE_SECONDS ||
        (isNear(keyframe.seconds, at) && keyframe.bend === null),
    )
  );
};

export const facedTrackOf = (
  keyframes: readonly TimedKeyframe[],
  picture: StepPicture,
  steps: readonly PictureStep[],
  facingDegrees: number | null,
): TimedKeyframe[] => {
  const { wayStart, at } = picture;
  const pinned = pinnedAtOf(keyframes, at);
  const holdEnd = holdEndOf(pinned, at, steps, 'facing');
  const start = wayStart === null ? null : poseOf(pinned, wayStart);
  const turned = pinned.map((keyframe) => {
    if (isNear(keyframe.seconds, at)) {
      return { ...keyframe, facingDegrees };
    }
    if (
      wayStart === null ||
      start === null ||
      keyframe.seconds <= wayStart + KEY_TOLERANCE_SECONDS ||
      keyframe.seconds > at
    ) {
      return keyframe;
    }

    return {
      ...keyframe,
      facingDegrees: facingOnMove(
        start.facingDegrees,
        facingDegrees,
        (keyframe.seconds - wayStart) / (at - wayStart),
      ),
    };
  });

  return holdsChangedOf(turned, picture, holdEnd, (keyframe) => ({ ...keyframe, facingDegrees }));
};
