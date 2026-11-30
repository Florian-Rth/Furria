import type { StagePoint, TimedKeyframe } from '@furria/studio/choreography-motion';
import type { StageShare } from '@furria/studio/studio-edits';
import { GRID_METRES } from '@furria/studio/studio-edits';
import type { StageSize } from '@furria/studio/studio-formation';
import { onStageOf } from '@furria/studio/studio-formation';

const HALF = 0.5;
export const STRAIGHT_METRES = GRID_METRES / 2;

export const sameTrack = (
  left: readonly TimedKeyframe[],
  right: readonly TimedKeyframe[],
): boolean => left === right || JSON.stringify(left) === JSON.stringify(right);

const midpointOf = (from: StagePoint, to: StagePoint): StagePoint => ({
  rightMetres: (from.rightMetres + to.rightMetres) * HALF,
  backMetres: (from.backMetres + to.backMetres) * HALF,
});

export const bendHandleOf = (
  keyframes: readonly TimedKeyframe[],
  index: number,
): StagePoint | null => {
  const from = keyframes[index];
  const to = keyframes[index + 1];

  if (from === undefined || to === undefined) {
    return null;
  }

  return to.bend ?? midpointOf(from.position, to.position);
};

const withArrival = (
  keyframes: readonly TimedKeyframe[],
  index: number,
  change: (keyframe: TimedKeyframe) => TimedKeyframe,
): readonly TimedKeyframe[] =>
  keyframes[index] === undefined || keyframes[index + 1] === undefined
    ? keyframes
    : keyframes.map((keyframe, at) => (at === index + 1 ? change(keyframe) : keyframe));

export const bentMoveOf = (
  keyframes: readonly TimedKeyframe[],
  index: number,
  bend: StagePoint,
  stage: StageSize,
): readonly TimedKeyframe[] => {
  const from = keyframes[index];
  const to = keyframes[index + 1];

  if (from === undefined || to === undefined) {
    return keyframes;
  }

  const middle = midpointOf(from.position, to.position);
  const straight =
    Math.hypot(bend.rightMetres - middle.rightMetres, bend.backMetres - middle.backMetres) <
    STRAIGHT_METRES;

  return withArrival(keyframes, index, (keyframe) => ({
    ...keyframe,
    bend: straight ? null : onStageOf(bend, stage),
  }));
};

export const stagePointOfShare = (share: StageShare, stage: StageSize): StagePoint =>
  onStageOf(
    {
      rightMetres: stage.widthMetres / 2 - share.x * stage.widthMetres,
      backMetres: share.y * stage.depthMetres,
    },
    stage,
  );
