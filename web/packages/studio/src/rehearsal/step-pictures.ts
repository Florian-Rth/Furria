import type { SpotPath, SpotPose, StagePoint, TimedKeyframe } from '../models/choreography-motion';
import { poseAt } from '../models/choreography-motion';
import type { MusicSegment, TimelineRange } from '../models/music-timeline';
import { KEY_TOLERANCE_SECONDS, samePlace } from '../models/studio-edits';
import type { StageSize } from '../models/studio-formation';
import { anchoredTrackOf, formationAt } from '../models/studio-formation';
import type { Keyframe } from '../models/studio-schemas';

const SOFT_EASING: TimedKeyframe['easing'] = 'easeInOut';
const HOLD_EASING: TimedKeyframe['easing'] = 'linear';
const TRACK_SPOT = 0;

export interface StepPicture {
  stepId: number | null;
  wayStart: number | null;
  at: number;
}

export interface PictureStep {
  stepId: number;
  range: TimelineRange;
}

export type PictureMoves = ReadonlyMap<number, StagePoint>;

const isNear = (left: number, right: number): boolean =>
  Math.abs(left - right) <= KEY_TOLERANCE_SECONDS;

const byTime = (left: TimedKeyframe, right: TimedKeyframe): number => left.seconds - right.seconds;

const stepsInTimeOf = (steps: readonly PictureStep[]): PictureStep[] =>
  steps.toSorted((left, right) => left.range.start - right.range.start);

export const stepPicturesOf = (steps: readonly PictureStep[]): StepPicture[] => {
  const ordered = stepsInTimeOf(steps);
  const first = ordered[0];

  return first === undefined
    ? []
    : [
        { stepId: null, wayStart: null, at: first.range.start },
        ...ordered.map((step) => ({
          stepId: step.stepId,
          wayStart: step.range.start,
          at: step.range.end,
        })),
      ];
};

const poseOf = (keyframes: readonly TimedKeyframe[], seconds: number): SpotPose | null =>
  poseAt({ spotId: TRACK_SPOT, keyframes }, seconds);

const heldAt = (
  keyframes: readonly TimedKeyframe[],
  seconds: number,
  place: StagePoint | null,
): TimedKeyframe[] => {
  if (keyframes.some((keyframe) => isNear(keyframe.seconds, seconds))) {
    return [...keyframes];
  }

  const pose = poseOf(keyframes, seconds);
  const position = place ?? pose?.position ?? null;

  return position === null
    ? [...keyframes]
    : [
        ...keyframes,
        {
          seconds,
          position,
          bend: null,
          easing: HOLD_EASING,
          facingDegrees: pose?.facingDegrees ?? null,
        },
      ].toSorted(byTime);
};

const withoutWayOf = (
  keyframes: readonly TimedKeyframe[],
  { wayStart, at }: StepPicture,
): TimedKeyframe[] => {
  if (wayStart === null) {
    return [...keyframes];
  }

  return keyframes.filter(
    (keyframe) =>
      keyframe.seconds <= wayStart + KEY_TOLERANCE_SECONDS ||
      keyframe.seconds >= at - KEY_TOLERANCE_SECONDS,
  );
};

const placedAtOf = (
  keyframes: readonly TimedKeyframe[],
  at: number,
  place: StagePoint,
): TimedKeyframe[] => {
  const existing = keyframes.find((keyframe) => isNear(keyframe.seconds, at));

  if (existing !== undefined) {
    return keyframes.map((keyframe) =>
      keyframe === existing ? { ...keyframe, position: place, bend: null } : keyframe,
    );
  }

  return [
    ...keyframes,
    {
      seconds: at,
      position: place,
      bend: null,
      easing: SOFT_EASING,
      facingDegrees: poseOf(keyframes, at)?.facingDegrees ?? null,
    },
  ].toSorted(byTime);
};

const isInside = (keyframe: TimedKeyframe, step: PictureStep): boolean =>
  keyframe.seconds > step.range.start + KEY_TOLERANCE_SECONDS &&
  keyframe.seconds <= step.range.end + KEY_TOLERANCE_SECONDS;

const hasOwnPicture = (keyframes: readonly TimedKeyframe[], step: PictureStep): boolean => {
  const first = keyframes[0];
  const start = poseOf(keyframes, step.range.start)?.position ?? null;

  return keyframes.some(
    (keyframe) =>
      isInside(keyframe, step) &&
      (keyframe === first || start === null || !samePlace(keyframe.position, start)),
  );
};

const holdEndOf = (
  keyframes: readonly TimedKeyframe[],
  at: number,
  steps: readonly PictureStep[],
): number | null =>
  stepsInTimeOf(steps).find(
    (step) => step.range.start >= at - KEY_TOLERANCE_SECONDS && hasOwnPicture(keyframes, step),
  )?.range.start ?? null;

const isHeld = (seconds: number, picture: StepPicture, holdEnd: number | null): boolean => {
  const beforeDance = picture.wayStart === null && seconds < picture.at - KEY_TOLERANCE_SECONDS;
  const afterPicture =
    seconds > picture.at + KEY_TOLERANCE_SECONDS &&
    (holdEnd === null || seconds <= holdEnd + KEY_TOLERANCE_SECONDS);

  return beforeDance || afterPicture;
};

const holdsCarriedOf = (
  keyframes: readonly TimedKeyframe[],
  picture: StepPicture,
  holdEnd: number | null,
  place: StagePoint,
): TimedKeyframe[] => {
  const carried = keyframes.map((keyframe) =>
    isHeld(keyframe.seconds, picture, holdEnd)
      ? { ...keyframe, position: place, bend: null }
      : keyframe,
  );

  return holdEnd === null || holdEnd <= picture.at + KEY_TOLERANCE_SECONDS
    ? carried
    : heldAt(carried, holdEnd, place);
};

export const pictureTrackOf = (
  keyframes: readonly TimedKeyframe[],
  picture: StepPicture,
  steps: readonly PictureStep[],
  place: StagePoint,
): TimedKeyframe[] => {
  const holdEnd = holdEndOf(keyframes, picture.at, steps);
  const pinned =
    picture.wayStart === null ? [...keyframes] : heldAt(keyframes, picture.wayStart, null);
  const placed = placedAtOf(withoutWayOf(pinned, picture), picture.at, place);

  return holdsCarriedOf(placed, picture, holdEnd, place);
};

export interface StoredTrack {
  spotId: number;
  keyframes: readonly Keyframe[];
}

export interface PictureMusic {
  segments: readonly MusicSegment[];
  stage: StageSize;
}

export const pictureTracksOf = (
  stored: readonly StoredTrack[],
  paths: readonly SpotPath[],
  picture: StepPicture,
  steps: readonly PictureStep[],
  moves: PictureMoves,
  music: PictureMusic,
): Record<number, Keyframe[]> => {
  const stepEnds = steps.map((step) => step.range.end);

  return Object.fromEntries(
    [...moves].map(([spotId, place]) => [
      spotId,
      anchoredTrackOf(
        stored.find((track) => track.spotId === spotId)?.keyframes ?? [],
        pictureTrackOf(
          paths.find((path) => path.spotId === spotId)?.keyframes ?? [],
          picture,
          steps,
          place,
        ),
        music.segments,
        music.stage,
        stepEnds,
      ),
    ]),
  );
};

const NO_FORMATION: ReadonlyMap<number, StagePoint> = new Map();

export const pictureFormationOf = (
  paths: readonly SpotPath[],
  picture: StepPicture,
): ReadonlyMap<number, StagePoint> => formationAt(paths, picture.at);

export const wayStartFormationOf = (
  paths: readonly SpotPath[],
  picture: StepPicture,
): ReadonlyMap<number, StagePoint> =>
  picture.wayStart === null ? NO_FORMATION : formationAt(paths, picture.wayStart);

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
