import type { SpotPath, StagePoint } from '@furria/studio/choreography-motion';
import { poseAt } from '@furria/studio/choreography-motion';
import type { TimelineRange } from '@furria/studio/music-timeline';
import { viewPointOf } from '@furria/studio/stage-view';
import type { StudioSpot, StudioStage } from '@furria/studio/studio-schemas';
import type { KkStageInkDiscKind, KkStageInkLineKind } from '@furria/ui/KkStageInk';

export interface FormationPoint {
  x: number;
  y: number;
}

export interface FormationWay {
  points: readonly FormationPoint[];
  kind: KkStageInkLineKind;
}

export interface FormationDot extends FormationPoint {
  spotId: number;
  number: number;
  own: boolean;
  open: boolean;
}

const SAME_PLACE_SHARE = 0.005;
const SEGMENT_SAMPLES = 8;

const clampShare = (value: number): number => Math.min(1, Math.max(0, value));

export const isSamePlace = (left: FormationPoint, right: FormationPoint): boolean =>
  Math.abs(left.x - right.x) < SAME_PLACE_SHARE && Math.abs(left.y - right.y) < SAME_PLACE_SHARE;

const formationPointOf = (position: StagePoint, stage: StudioStage): FormationPoint => {
  const point = viewPointOf(position, stage, 'dancers');

  return {
    x: clampShare(point.x / stage.widthMetres),
    y: clampShare(point.y / stage.depthMetres),
  };
};

export const formationAt = (
  paths: readonly SpotPath[],
  spots: readonly StudioSpot[],
  stage: StudioStage,
  seconds: number,
  ownSpotId: number | null,
): FormationDot[] =>
  spots.flatMap((spot) => {
    const path = paths.find((candidate) => candidate.spotId === spot.spotId);
    const pose = path === undefined ? null : poseAt(path, seconds);

    return pose === null
      ? []
      : [
          {
            spotId: spot.spotId,
            number: spot.number,
            ...formationPointOf(pose.position, stage),
            own: spot.spotId === ownSpotId,
            open: spot.person === null,
          },
        ];
  });

export const wayTimesOf = (path: SpotPath, from: number, to: number): number[] => {
  const inner = path.keyframes
    .map((keyframe) => keyframe.seconds)
    .filter((seconds) => seconds > from && seconds < to);
  const borders = [from, ...inner, to];

  return borders.flatMap((start, index) => {
    const end = borders[index + 1];

    return end === undefined
      ? [start]
      : Array.from(
          { length: SEGMENT_SAMPLES },
          (_, sample) => start + ((end - start) * sample) / SEGMENT_SAMPLES,
        );
  });
};

export const formationWayOf = (
  path: SpotPath,
  window: TimelineRange,
  stage: StudioStage,
): FormationPoint[] =>
  wayTimesOf(path, window.start, window.end).flatMap((seconds) => {
    const pose = poseAt(path, seconds);

    return pose === null ? [] : [formationPointOf(pose.position, stage)];
  });

export const formationDotKindOf = (dot: FormationDot): KkStageInkDiscKind => {
  if (dot.own) {
    return 'own';
  }

  return dot.open ? 'open' : 'cast';
};
