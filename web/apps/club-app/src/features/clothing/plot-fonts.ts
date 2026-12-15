import type { PlotFont } from './print-schemas';
import { PlotFontSchema } from './print-schemas';

export const PLOT_FONTS: readonly PlotFont[] = PlotFontSchema.options;

export const PLOT_FONT_LABELS: Record<PlotFont, string> = {
  block: 'Block',
  clear: 'Klar',
  classic: 'Klassik',
  script: 'Schrift',
};

export interface PlotFontFace {
  family: string;
  weight: number;
}

export const PLOT_FONT_FACES: Record<PlotFont, PlotFontFace> = {
  block: { family: "'Anton', sans-serif", weight: 400 },
  clear: { family: "'Archivo Black', sans-serif", weight: 400 },
  classic: { family: "'Bitter', serif", weight: 700 },
  script: { family: "'Pacifico', cursive", weight: 400 },
};

let loading: Promise<void> | null = null;

export const loadPlotFonts = (): Promise<void> => {
  loading ??= Promise.all([
    import('@fontsource/anton/400.css'),
    import('@fontsource/archivo-black/400.css'),
    import('@fontsource/bitter/700.css'),
    import('@fontsource/pacifico/400.css'),
  ])
    .then(() =>
      Promise.all(
        PLOT_FONTS.map((font) => {
          const face = PLOT_FONT_FACES[font];

          return document.fonts.load(`${face.weight} 1em ${face.family}`);
        }),
      ),
    )
    .then(
      () => undefined,
      (error: Error) => {
        loading = null;
        throw error;
      },
    );

  return loading;
};
