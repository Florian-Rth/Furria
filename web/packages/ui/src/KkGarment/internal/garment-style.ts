import type { CSSProperties } from 'react';
import type { GarmentPaint } from './garment-paint';
import type { GarmentShape } from './garment-shapes';

const OUTLINE = 'currentColor';
const OUTLINE_OPACITY = 0.16;
const OUTLINE_WIDTH = 0.8;
const SEAM_WIDTH = 1;
const SHADOW_OPACITY = 0.1;
const STITCH_DASH = '2 2';
const GOLD = 'var(--kk-garment-gold)';

const outlined = (fill: string): CSSProperties => ({
  fill,
  stroke: OUTLINE,
  strokeOpacity: OUTLINE_OPACITY,
  strokeWidth: OUTLINE_WIDTH,
  strokeLinejoin: 'round',
});

const line = (stroke: string, width: number): CSSProperties => ({
  fill: 'none',
  stroke,
  strokeWidth: width,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
});

export const garmentStyleOf = (shape: GarmentShape, paint: GarmentPaint): CSSProperties => {
  const width = shape.width ?? SEAM_WIDTH;

  switch (shape.role) {
    case 'shadow':
      return { fill: OUTLINE, fillOpacity: SHADOW_OPACITY };
    case 'body':
      return outlined(paint.body);
    case 'shade':
      return outlined(paint.shade);
    case 'deep':
      return { fill: paint.deep };
    case 'seam':
      return line(paint.seam, width);
    case 'stitch':
      return { ...line(paint.seam, width), strokeDasharray: STITCH_DASH };
    case 'trim':
      return outlined(paint.trim);
    case 'trimLine':
      return line(paint.trim, width);
    case 'gold':
      return { fill: GOLD };
    case 'goldLine':
      return line(GOLD, width);
  }
};
