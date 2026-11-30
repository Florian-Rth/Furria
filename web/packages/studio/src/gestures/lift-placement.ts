import type { GesturePoint } from './gesture-recogniser';

export interface LiftSize {
  width: number;
  height: number;
}

export type LiftSide = 'above' | 'below';

export interface LiftPlacement {
  x: number;
  y: number;
  side: LiftSide;
}

export const LIFT_GAP = 56;

const clamp = (value: number, min: number, max: number): number =>
  min > max ? (min + max) / 2 : Math.min(Math.max(value, min), max);

export const liftPlacementOf = (
  finger: GesturePoint,
  area: LiftSize,
  lifted: LiftSize,
  gap: number = LIFT_GAP,
  roomAbove: number = 0,
): LiftPlacement => {
  const halfWidth = lifted.width / 2;
  const halfHeight = lifted.height / 2;
  const x = clamp(finger.x, halfWidth, area.width - halfWidth);
  const above = finger.y - gap - halfHeight;
  if (above - halfHeight >= -roomAbove) {
    return { x, y: above, side: 'above' };
  }

  return { x, y: finger.y + gap + halfHeight, side: 'below' };
};
