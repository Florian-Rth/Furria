import type { StagePoint } from '@furria/studio/choreography-motion';

export const KEY_TOLERANCE_SECONDS = 1e-3;

export const samePlace = (left: StagePoint, right: StagePoint): boolean =>
  left.rightMetres === right.rightMetres && left.backMetres === right.backMetres;

export const GRID_METRES = 0.25;

export const snappedToGrid = (value: number): number =>
  Math.round(value / GRID_METRES) * GRID_METRES + 0;

export interface StageShare {
  x: number;
  y: number;
}

export const freePointOf = (
  origin: StagePoint,
  delta: StageShare,
  stage: { widthMetres: number; depthMetres: number },
): StagePoint => {
  const half = stage.widthMetres / 2;

  return {
    rightMetres: Math.min(half, Math.max(-half, origin.rightMetres - delta.x * stage.widthMetres)),
    backMetres: Math.min(
      stage.depthMetres,
      Math.max(0, origin.backMetres + delta.y * stage.depthMetres),
    ),
  };
};

export const draggedPointOf = (
  origin: StagePoint,
  delta: StageShare,
  stage: { widthMetres: number; depthMetres: number },
): StagePoint => {
  const half = stage.widthMetres / 2;
  const right = origin.rightMetres - delta.x * stage.widthMetres;
  const back = origin.backMetres + delta.y * stage.depthMetres;

  return {
    rightMetres: Math.min(half, Math.max(-half, snappedToGrid(right))),
    backMetres: Math.min(stage.depthMetres, Math.max(0, snappedToGrid(back))),
  };
};
