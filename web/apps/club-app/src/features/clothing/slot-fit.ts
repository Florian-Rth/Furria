export interface MmSize {
  widthMm: number;
  heightMm: number;
}

export interface MmOffset {
  xMm: number;
  yMm: number;
}

const FIT_SHARE = 0.98;
const BILLED_HEIGHT_MARGIN_MM = 0.02;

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

export const slotFontSizeOf = (
  ink: MmSize,
  fontSizeMm: number,
  box: MmSize,
  textHeightMm: number | null,
  capHeightMm: number,
): number | null => {
  if (textHeightMm === null) {
    return fittedFontSizeOf(ink, fontSizeMm, box);
  }
  if (
    textHeightMm <= 0 ||
    capHeightMm <= 0 ||
    ink.widthMm <= 0 ||
    ink.heightMm <= 0 ||
    box.widthMm <= 0 ||
    box.heightMm <= 0
  ) {
    return null;
  }

  const heightLimitMm = Math.min(textHeightMm, box.heightMm) - BILLED_HEIGHT_MARGIN_MM;
  if (heightLimitMm <= 0) {
    return null;
  }
  const capScale = heightLimitMm / capHeightMm;
  const inkScale = heightLimitMm / ink.heightMm;
  const widthScale = box.widthMm / ink.widthMm;

  return fontSizeMm * Math.min(capScale, inkScale, widthScale);
};
