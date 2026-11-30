import type { StagePoint, TimedKeyframe } from '../models/choreography-motion';
import { facingOnMove, pointOnMove, SWITCH_EASING } from '../models/choreography-motion';
import type { TimelineRange } from '../models/music-timeline';
import { KEY_TOLERANCE_SECONDS, snappedToGrid } from '../models/studio-edits';
import { STRAIGHT_METRES } from '../models/studio-movement';
import type { PictureStep, StepPicture } from './step-pictures';
import {
  HOLD_EASING,
  holdEndOf,
  holdsChangedOf,
  isNear,
  pictureTrackOf,
  pinnedAtOf,
  poseOf,
  rewalkedOf,
  SOFT_EASING,
  walkEasingOf,
  walkOf,
} from './step-pictures';
import { isInsideRoom, retimedOf } from './step-walks';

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

const windowSamplesOf = (
  samples: readonly WaySample[],
  window: TimelineRange,
  start: StagePoint,
): WaySample[] => {
  const inWindow = samples
    .filter((sample) => sample.seconds > window.start + KEY_TOLERANCE_SECONDS)
    .map((sample) => ({ ...sample, seconds: Math.min(window.end, sample.seconds) }))
    .toSorted((left, right) => left.seconds - right.seconds);
  const latest = inWindow.filter(
    (sample, index) => !isNear(sample.seconds, inWindow[index + 1]?.seconds ?? Number.NaN),
  );

  return [{ seconds: window.start, point: start }, ...latest];
};

const stoppedAtOf = (samples: readonly WaySample[]): number | null => {
  const last = samples.at(-1);
  if (last === undefined) {
    return null;
  }
  const lastMoving = samples.findLastIndex(
    (sample) => distanceOf(sample.point, last.point) > REST_METRES,
  );

  return samples[lastMoving + 1]?.seconds ?? null;
};

const stretchedToWindowOf = (samples: readonly WaySample[], window: TimelineRange): WaySample[] => {
  const last = samples.at(-1);
  const stoppedAt = stoppedAtOf(samples);
  if (
    last === undefined ||
    stoppedAt === null ||
    stoppedAt <= window.start + KEY_TOLERANCE_SECONDS
  ) {
    return [...samples];
  }
  const retimed = retimedOf({ start: window.start, end: stoppedAt }, window);
  const moving = samples.filter((sample) => sample.seconds < stoppedAt - KEY_TOLERANCE_SECONDS);

  return [
    ...moving.map((sample) => ({ ...sample, seconds: retimed(sample.seconds) })),
    { seconds: window.end, point: last.point },
  ];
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
  window: TimelineRange,
): TimedKeyframe[] => {
  const { walkRoom, at } = picture;
  const start = poseOf(keyframes, window.start);

  if (walkRoom === null || start === null || !isInsideRoom(window, walkRoom)) {
    return [...keyframes];
  }

  const windowed = windowSamplesOf(samples, window, start.position);
  const moved = windowed.some((sample) => distanceOf(sample.point, start.position) > REST_METRES);
  const drawn = stretchedToWindowOf(windowed, window);
  const last = drawn.at(-1);

  if (last === undefined || drawn.length < 2 || !moved) {
    return [...keyframes];
  }

  const arrival = arrivalOf(last.point);
  const placed = pictureTrackOf(keyframes, picture, steps, arrival);
  const endFacing = poseOf(placed, at)?.facingDegrees ?? null;
  const fitted = restingKeysOf(
    start.position,
    fittedKeysOf([...drawn.slice(0, -1), { ...last, point: arrival }], 0, drawn.length - 1),
  );
  const moving = movesOf(start.position, fitted);
  const way: TimedKeyframe[] = fitted.map((key, index) => ({
    seconds: key.seconds,
    position: key.position,
    bend: key.bend,
    easing: walkEasingOf(moving, index),
    facingDegrees: isNear(key.seconds, window.end)
      ? endFacing
      : facingOnMove(
          start.facingDegrees,
          endFacing,
          (key.seconds - window.start) / (window.end - window.start),
        ),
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

  return rewalkedOf(placed, picture, window.start, [...way, ...held]);
};

export const straightTrackOf = (
  keyframes: readonly TimedKeyframe[],
  picture: StepPicture,
): TimedKeyframe[] => {
  const walk = walkOf(keyframes, picture);
  const end = poseOf(keyframes, picture.at);

  if (walk === null || end === null) {
    return [...keyframes];
  }

  return rewalkedOf(keyframes, picture, walk.start, [
    {
      seconds: walk.end,
      position: end.position,
      bend: null,
      easing: SOFT_EASING,
      facingDegrees: end.facingDegrees,
    },
  ]);
};

export const isStraightWayOf = (
  keyframes: readonly TimedKeyframe[],
  picture: StepPicture,
): boolean => {
  const walk = walkOf(keyframes, picture);

  return (
    walk === null ||
    keyframes.every(
      (keyframe) =>
        keyframe.seconds <= walk.start + KEY_TOLERANCE_SECONDS ||
        keyframe.seconds > walk.end + KEY_TOLERANCE_SECONDS ||
        (isNear(keyframe.seconds, walk.end) && keyframe.bend === null),
    )
  );
};

export const facedTrackOf = (
  keyframes: readonly TimedKeyframe[],
  picture: StepPicture,
  steps: readonly PictureStep[],
  facingDegrees: number | null,
): TimedKeyframe[] => {
  const { at } = picture;
  const walk = walkOf(keyframes, picture);
  const switching = walk === null && picture.walkRoom !== null;
  const pinned = pinnedAtOf(keyframes, at, switching ? SWITCH_EASING : HOLD_EASING);
  const holdEnd = holdEndOf(pinned, picture, steps, 'facing');
  const start = walk === null ? null : poseOf(pinned, walk.start);
  const arrival = walk?.end ?? at;
  const turned = pinned.map((keyframe) => {
    if (
      keyframe.seconds >= arrival - KEY_TOLERANCE_SECONDS &&
      keyframe.seconds <= at + KEY_TOLERANCE_SECONDS
    ) {
      return switching && isNear(keyframe.seconds, at)
        ? { ...keyframe, facingDegrees, easing: SWITCH_EASING }
        : { ...keyframe, facingDegrees };
    }
    if (
      walk === null ||
      start === null ||
      keyframe.seconds <= walk.start + KEY_TOLERANCE_SECONDS ||
      keyframe.seconds > walk.end
    ) {
      return keyframe;
    }

    return {
      ...keyframe,
      facingDegrees: facingOnMove(
        start.facingDegrees,
        facingDegrees,
        (keyframe.seconds - walk.start) / (walk.end - walk.start),
      ),
    };
  });

  return holdsChangedOf(turned, picture, holdEnd, (keyframe) => ({ ...keyframe, facingDegrees }));
};
