export const PRINT_STAGE_UNITS = 1000;

const MIN_SIDE = 0.03;

export interface KkPrintRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface KkPrintAreaFrame {
  x: number;
  y: number;
  width: number;
  height: number;
  unitsPerMm: number;
}

export interface KkPrintBox {
  maxWidthMm: number;
  maxHeightMm: number;
}

export interface KkPrintInkTransform {
  xMm: number;
  yMm: number;
  rotationDeg: number;
  scale: number;
}

interface KkPrintInkBase {
  key: string;
  transform: KkPrintInkTransform;
}

export interface KkPrintInkPath extends KkPrintInkBase {
  kind: 'path';
  pathData: string;
  colour: string;
}

export interface KkPrintInkImage extends KkPrintInkBase {
  kind: 'image';
  src: string;
  widthMm: number;
  heightMm: number;
  colour: string | null;
}

export type KkPrintInkLayer = KkPrintInkPath | KkPrintInkImage;

export const printInkTransformOf = ({
  xMm,
  yMm,
  rotationDeg,
  scale,
}: KkPrintInkTransform): string =>
  `translate(${xMm} ${yMm}) rotate(${rotationDeg}) scale(${scale})`;

export type KkPrintRectGrip = 'move' | 'nw' | 'ne' | 'se' | 'sw';

export interface KkPrintShift {
  dx: number;
  dy: number;
}

const clamp = (value: number, low: number, high: number): number =>
  Math.min(high, Math.max(low, value));

export const printAreaFrameOf = (
  rect: KkPrintRect,
  maxWidthMm: number,
  maxHeightMm: number,
): KkPrintAreaFrame => {
  const rectWidth = rect.width * PRINT_STAGE_UNITS;
  const rectHeight = rect.height * PRINT_STAGE_UNITS;
  const unitsPerMm = Math.min(rectWidth / maxWidthMm, rectHeight / maxHeightMm);
  const width = maxWidthMm * unitsPerMm;
  const height = maxHeightMm * unitsPerMm;

  return {
    x: rect.left * PRINT_STAGE_UNITS + (rectWidth - width) / 2,
    y: rect.top * PRINT_STAGE_UNITS + (rectHeight - height) / 2,
    width,
    height,
    unitsPerMm,
  };
};

export const pxPerMmOf = (frame: KkPrintAreaFrame, stageWidthPx: number): number =>
  (frame.unitsPerMm * stageWidthPx) / PRINT_STAGE_UNITS;

const movedRect = (rect: KkPrintRect, shift: KkPrintShift): KkPrintRect => ({
  ...rect,
  left: clamp(rect.left + shift.dx, 0, 1 - rect.width),
  top: clamp(rect.top + shift.dy, 0, 1 - rect.height),
});

const resizedRect = (
  rect: KkPrintRect,
  grip: Exclude<KkPrintRectGrip, 'move'>,
  shift: KkPrintShift,
): KkPrintRect => {
  const right = rect.left + rect.width;
  const bottom = rect.top + rect.height;
  const movesLeft = grip === 'nw' || grip === 'sw';
  const movesTop = grip === 'nw' || grip === 'ne';
  const left = movesLeft ? clamp(rect.left + shift.dx, 0, right - MIN_SIDE) : rect.left;
  const top = movesTop ? clamp(rect.top + shift.dy, 0, bottom - MIN_SIDE) : rect.top;
  const nextRight = movesLeft ? right : clamp(right + shift.dx, left + MIN_SIDE, 1);
  const nextBottom = movesTop ? bottom : clamp(bottom + shift.dy, top + MIN_SIDE, 1);

  return { left, top, width: nextRight - left, height: nextBottom - top };
};

export const shiftPrintRect = (
  rect: KkPrintRect,
  grip: KkPrintRectGrip,
  shift: KkPrintShift,
): KkPrintRect => (grip === 'move' ? movedRect(rect, shift) : resizedRect(rect, grip, shift));
