import type { PlotFaces } from './plot-faces';
import { capHeightOf, outlineText, plottableTextOf } from './plot-outline';
import type { PlotFont } from './print-schemas';

const TEXT_EM_MM = 100;

export interface OutlinedText {
  text: string;
  pathData: string;
  widthMm: number;
  heightMm: number;
  capHeightMm: number;
}

export const outlinedTextOf = (
  faces: PlotFaces,
  font: PlotFont,
  text: string,
): OutlinedText | null | undefined => {
  const fontFaces = faces.get(font);
  if (fontFaces === undefined) {
    return undefined;
  }
  const plottable = plottableTextOf(fontFaces, text);
  const outline = outlineText(fontFaces, plottable, TEXT_EM_MM);
  if (outline === null) {
    return null;
  }

  return {
    ...outline,
    text: plottable,
    capHeightMm: capHeightOf(fontFaces, TEXT_EM_MM) ?? TEXT_EM_MM,
  };
};
