import type { SpotPath, SpotPose, StagePoint, TimedKeyframe } from '../models/choreography-motion';
import { poseAt } from '../models/choreography-motion';
import type { MusicSegment, TimelineRange } from '../models/music-timeline';
import { KEY_TOLERANCE_SECONDS, samePlace } from '../models/studio-edits';
import type { StageSize } from '../models/studio-formation';
import { anchoredTrackOf, formationAt } from '../models/studio-formation';
import type { Keyframe } from '../models/studio-schemas';

export const SOFT_EASING: TimedKeyframe['easing'] = 'easeInOut';
export const HOLD_EASING: TimedKeyframe['easing'] = 'linear';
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

export const isNear = (left: number, right: number): boolean =>
  Math.abs(left - right) <= KEY_TOLERANCE_SECONDS;

export const byTime = (left: TimedKeyframe, right: TimedKeyframe): number =>
  left.seconds - right.seconds;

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

export const poseOf = (keyframes: readonly TimedKeyframe[], seconds: number): SpotPose | null =>
  poseAt({ spotId: TRACK_SPOT, keyframes }, seconds);

export const pinnedAtOf = (
  keyframes: readonly TimedKeyframe[],
  seconds: number,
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
          easing: HOLD_EASING,
          facingDegrees: pose.facingDegrees,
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

export type HoldKind = 'place' | 'facing';

const holdsOn = (kind: HoldKind, keyframe: TimedKeyframe, start: SpotPose): boolean =>
  kind === 'place'
    ? samePlace(keyframe.position, start.position)
    : keyframe.facingDegrees === start.facingDegrees;

const hasOwnPicture = (
  keyframes: readonly TimedKeyframe[],
  step: PictureStep,
  kind: HoldKind,
): boolean => {
  const first = keyframes[0];
  const start = poseOf(keyframes, step.range.start);

  return keyframes.some(
    (keyframe) =>
      isInside(keyframe, step) &&
      (keyframe === first || start === null || !holdsOn(kind, keyframe, start)),
  );
};

export const holdEndOf = (
  keyframes: readonly TimedKeyframe[],
  at: number,
  steps: readonly PictureStep[],
  kind: HoldKind,
): number | null =>
  stepsInTimeOf(steps).find(
    (step) =>
      step.range.start >= at - KEY_TOLERANCE_SECONDS && hasOwnPicture(keyframes, step, kind),
  )?.range.start ?? null;

const isHeld = (seconds: number, picture: StepPicture, holdEnd: number | null): boolean => {
  const beforeDance = picture.wayStart === null && seconds < picture.at - KEY_TOLERANCE_SECONDS;
  const afterPicture =
    seconds > picture.at + KEY_TOLERANCE_SECONDS &&
    (holdEnd === null || seconds <= holdEnd + KEY_TOLERANCE_SECONDS);

  return beforeDance || afterPicture;
};

export type KeyChange = (keyframe: TimedKeyframe) => TimedKeyframe;

export const holdsChangedOf = (
  keyframes: readonly TimedKeyframe[],
  picture: StepPicture,
  holdEnd: number | null,
  change: KeyChange,
): TimedKeyframe[] => {
  const changed = keyframes.map((keyframe) =>
    isHeld(keyframe.seconds, picture, holdEnd) ? change(keyframe) : keyframe,
  );

  if (
    holdEnd === null ||
    holdEnd <= picture.at + KEY_TOLERANCE_SECONDS ||
    changed.some((keyframe) => isNear(keyframe.seconds, holdEnd))
  ) {
    return changed;
  }

  const pose = poseOf(keyframes, holdEnd);

  return pose === null
    ? changed
    : [
        ...changed,
        change({
          seconds: holdEnd,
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
  const holdEnd = holdEndOf(keyframes, picture.at, steps, 'place');
  const pinned =
    picture.wayStart === null ? [...keyframes] : pinnedAtOf(keyframes, picture.wayStart);
  const placed = placedAtOf(withoutWayOf(pinned, picture), picture.at, place);

  return holdsChangedOf(placed, picture, holdEnd, (keyframe) => ({
    ...keyframe,
    position: place,
    bend: null,
  }));
};

export interface StoredTrack {
  spotId: number;
  keyframes: readonly Keyframe[];
}

export interface PictureMusic {
  segments: readonly MusicSegment[];
  stage: StageSize;
}

export const anchoredTracksOf = (
  stored: readonly StoredTrack[],
  steps: readonly PictureStep[],
  music: PictureMusic,
  tracks: ReadonlyMap<number, readonly TimedKeyframe[]>,
): Record<number, Keyframe[]> => {
  const stepEnds = steps.map((step) => step.range.end);

  return Object.fromEntries(
    [...tracks].map(([spotId, keyframes]) => [
      spotId,
      anchoredTrackOf(
        stored.find((track) => track.spotId === spotId)?.keyframes ?? [],
        keyframes,
        music.segments,
        music.stage,
        stepEnds,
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
