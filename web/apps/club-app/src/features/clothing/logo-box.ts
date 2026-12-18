import type { MmOffset, MmSize } from './slot-fit';

export type LogoBox = MmSize & MmOffset;

const VIEW_BOX = /\bviewBox\s*=\s*(["'])([^"']*)\1/i;
const SVG_OPEN = /<svg\b[^>]*>/i;
const SEPARATORS = /[\s,]+/;

export const svgAspectOf = (markup: string): number | null => {
  const opening = SVG_OPEN.exec(markup)?.[0];
  const viewBox = opening === undefined ? undefined : VIEW_BOX.exec(opening)?.[2];
  if (viewBox === undefined) {
    return null;
  }
  const numbers = viewBox.trim().split(SEPARATORS).map(Number);
  const width = numbers[2];
  const height = numbers[3];

  return numbers.length === 4 &&
    width !== undefined &&
    height !== undefined &&
    Number.isFinite(width) &&
    Number.isFinite(height) &&
    width > 0 &&
    height > 0
    ? width / height
    : null;
};

export const pixelAspectOf = (widthPx: number, heightPx: number): number | null =>
  widthPx > 0 && heightPx > 0 ? widthPx / heightPx : null;

export const logoBoxOf = (aspect: number, area: MmSize): LogoBox | null => {
  if (aspect <= 0 || area.widthMm <= 0 || area.heightMm <= 0) {
    return null;
  }
  const widthMm = Math.min(area.widthMm, area.heightMm * aspect);
  const heightMm = widthMm / aspect;

  return {
    widthMm,
    heightMm,
    xMm: (area.widthMm - widthMm) / 2,
    yMm: (area.heightMm - heightMm) / 2,
  };
};
