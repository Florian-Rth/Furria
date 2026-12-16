import type { Font, Glyph, Path } from 'opentype.js';
import { pathDataOf } from './plot-path-data';
import type { MmOffset, MmSize } from './slot-fit';
import { centredOffsetOf, slotFontSizeOf } from './slot-fit';

export interface TextOutline extends MmSize {
  pathData: string;
}

export type FittedText = TextOutline & MmOffset;

const PROBE_SIZE_MM = 100;
const MISSING_GLYPH = 0;

interface Placed {
  face: Font;
  glyph: Glyph;
}

const faceFor = (faces: readonly Font[], char: string): Font | undefined =>
  faces.find((face) => face.charToGlyphIndex(char) !== MISSING_GLYPH);

export const plottableTextOf = (faces: readonly Font[], text: string): string =>
  Array.from(text)
    .filter((char) => faceFor(faces, char) !== undefined)
    .join('');

const pathOf = (
  faces: readonly Font[],
  text: string,
  sizeMm: number,
  originX: number,
  baselineY: number,
): Path | null => {
  let path: Path | null = null;
  let x = originX;
  let previous: Placed | null = null;

  for (const char of Array.from(text)) {
    const face = faceFor(faces, char);
    if (face === undefined) {
      return null;
    }
    const glyph = face.charToGlyph(char);
    const scale = sizeMm / face.unitsPerEm;
    if (previous !== null && previous.face === face) {
      x += face.getKerningValue(previous.glyph, glyph) * scale;
    }
    const glyphPath = glyph.getPath(x, baselineY, sizeMm);
    if (path === null) {
      path = glyphPath;
    } else {
      path.extend(glyphPath);
    }
    x += (glyph.advanceWidth ?? 0) * scale;
    previous = { face, glyph };
  }

  return path;
};

const hasInk = (path: Path | null): path is Path =>
  path?.commands.some((command) => command.type !== 'M' && command.type !== 'Z') ?? false;

export const outlineText = (
  faces: readonly Font[],
  text: string,
  sizeMm: number,
): TextOutline | null => {
  const probe = pathOf(faces, text, sizeMm, 0, 0);
  if (!hasInk(probe)) {
    return null;
  }

  const bounds = probe.getBoundingBox();
  const placed = pathOf(faces, text, sizeMm, -bounds.x1, -bounds.y1);
  if (placed === null) {
    return null;
  }

  return {
    pathData: pathDataOf(placed.commands),
    widthMm: bounds.x2 - bounds.x1,
    heightMm: bounds.y2 - bounds.y1,
  };
};

const CAP_PROBE = 'H';

const capHeightUnitsOf = (face: Font): number | null => {
  const declared = face.tables.os2?.sCapHeight;
  if (typeof declared === 'number' && declared > 0) {
    return declared;
  }
  if (face.charToGlyphIndex(CAP_PROBE) === MISSING_GLYPH) {
    return null;
  }
  const bounds = face.charToGlyph(CAP_PROBE).getPath(0, 0, face.unitsPerEm).getBoundingBox();

  return bounds.y1 < 0 ? -bounds.y1 : null;
};

export const capHeightOf = (faces: readonly Font[], sizeMm: number): number | null => {
  const face = faces[0];
  const units = face === undefined ? null : capHeightUnitsOf(face);

  return face === undefined || units === null ? null : (units * sizeMm) / face.unitsPerEm;
};

export const fitText = (
  faces: readonly Font[],
  text: string,
  box: MmSize,
  textHeightMm: number | null,
): FittedText | null => {
  const probe = outlineText(faces, text, PROBE_SIZE_MM);
  const capHeightMm = capHeightOf(faces, PROBE_SIZE_MM) ?? probe?.heightMm ?? 0;
  const sizeMm =
    probe === null ? null : slotFontSizeOf(probe, PROBE_SIZE_MM, box, textHeightMm, capHeightMm);
  const outline = sizeMm === null ? null : outlineText(faces, text, sizeMm);

  return outline === null ? null : { ...outline, ...centredOffsetOf(outline, box) };
};
