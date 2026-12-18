import type { Font } from 'opentype.js';
import type { PlotFont } from './print-schemas';

interface FontFileModule {
  default: string;
}

type FontFileLoader = () => Promise<FontFileModule>;

const FACE_FILES: Record<PlotFont, readonly FontFileLoader[]> = {
  block: [
    () => import('@fontsource/anton/files/anton-latin-400-normal.woff?url'),
    () => import('@fontsource/anton/files/anton-latin-ext-400-normal.woff?url'),
  ],
  clear: [
    () => import('@fontsource/archivo-black/files/archivo-black-latin-400-normal.woff?url'),
    () => import('@fontsource/archivo-black/files/archivo-black-latin-ext-400-normal.woff?url'),
  ],
  classic: [
    () => import('@fontsource/bitter/files/bitter-latin-700-normal.woff?url'),
    () => import('@fontsource/bitter/files/bitter-latin-ext-700-normal.woff?url'),
  ],
  script: [
    () => import('@fontsource/pacifico/files/pacifico-latin-400-normal.woff?url'),
    () => import('@fontsource/pacifico/files/pacifico-latin-ext-400-normal.woff?url'),
  ],
};

export type PlotFaces = ReadonlyMap<PlotFont, readonly Font[]>;

export interface PlotFacesState {
  faces: PlotFaces;
  failed: ReadonlySet<PlotFont>;
}

let state: PlotFacesState = { faces: new Map(), failed: new Set() };
const loading = new Set<PlotFont>();
const listeners = new Set<() => void>();

const faceOf = async (loader: FontFileLoader): Promise<Font> => {
  const [file, opentype] = await Promise.all([loader(), import('opentype.js')]);
  const response = await fetch(file.default);

  return opentype.parse(await response.arrayBuffer());
};

const publish = (next: PlotFacesState): void => {
  state = next;
  listeners.forEach((listener) => {
    listener();
  });
};

const settle = (font: PlotFont, faces: readonly Font[]): void => {
  publish({ ...state, faces: new Map([...state.faces, [font, faces]]) });
};

const fail = (font: PlotFont): void => {
  publish({ ...state, failed: new Set([...state.failed, font]) });
};

export const loadPlotFaces = (font: PlotFont): void => {
  if (state.faces.has(font) || state.failed.has(font) || loading.has(font)) {
    return;
  }
  loading.add(font);
  void Promise.all(FACE_FILES[font].map(faceOf))
    .then((faces) => {
      settle(font, faces);
    })
    .catch(() => {
      fail(font);
    })
    .finally(() => {
      loading.delete(font);
    });
};

export const retryPlotFaces = (fonts: readonly PlotFont[]): void => {
  publish({
    ...state,
    failed: new Set([...state.failed].filter((font) => !fonts.includes(font))),
  });
  fonts.forEach(loadPlotFaces);
};

export const readPlotFaces = (): PlotFacesState => state;

export const subscribeToPlotFaces = (onChange: () => void): (() => void) => {
  listeners.add(onChange);

  return () => {
    listeners.delete(onChange);
  };
};
