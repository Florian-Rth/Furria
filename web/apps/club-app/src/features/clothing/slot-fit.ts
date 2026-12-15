export interface MmSize {
  widthMm: number;
  heightMm: number;
}

export interface MmOffset {
  xMm: number;
  yMm: number;
}

const FIT_SHARE = 0.98;

export const fittedFontSizeOf = (ink: MmSize, fontSizeMm: number, box: MmSize): number | null => {
  if (ink.widthMm <= 0 || ink.heightMm <= 0 || box.widthMm <= 0 || box.heightMm <= 0) {
    return null;
  }

  const scale = Math.min(box.widthMm / ink.widthMm, box.heightMm / ink.heightMm);

  return fontSizeMm * scale * FIT_SHARE;
};

export const centredOffsetOf = (ink: MmSize, box: MmSize): MmOffset => ({
  xMm: (box.widthMm - ink.widthMm) / 2,
  yMm: (box.heightMm - ink.heightMm) / 2,
});
