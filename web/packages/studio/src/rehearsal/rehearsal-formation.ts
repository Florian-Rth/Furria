import type { SpotPath } from '@furria/studio/choreography-motion';
import { poseAt } from '@furria/studio/choreography-motion';
import { viewPointOf } from '@furria/studio/stage-view';
import type { StudioSpot, StudioStage } from '@furria/studio/studio-schemas';
import type { KkStageInkDiscKind } from '@furria/ui/KkStageInk';

export interface FormationPoint {
  x: number;
  y: number;
}

export interface FormationDot extends FormationPoint {
  spotId: number;
  number: number;
  own: boolean;
  open: boolean;
}

const SAME_PLACE_SHARE = 0.005;

const clampShare = (value: number): number => Math.min(1, Math.max(0, value));

export const isSamePlace = (left: FormationPoint, right: FormationPoint): boolean =>
  Math.abs(left.x - right.x) < SAME_PLACE_SHARE && Math.abs(left.y - right.y) < SAME_PLACE_SHARE;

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

    if (pose === null) {
      return [];
    }

    const point = viewPointOf(pose.position, stage, 'audience');

    return [
      {
        spotId: spot.spotId,
        number: spot.number,
        x: clampShare(point.x / stage.widthMetres),
        y: clampShare(point.y / stage.depthMetres),
        own: spot.spotId === ownSpotId,
        open: spot.person === null,
      },
    ];
  });

export const formationDotKindOf = (dot: FormationDot): KkStageInkDiscKind => {
  if (dot.own) {
    return 'own';
  }

  return dot.open ? 'open' : 'cast';
};
