import type { PlotFont } from './print-schemas';
import { PlotFontSchema } from './print-schemas';

export const PLOT_FONTS: readonly PlotFont[] = PlotFontSchema.options;

export const PLOT_FONT_LABELS: Record<PlotFont, string> = {
  block: 'Block',
  clear: 'Klar',
  classic: 'Klassik',
  script: 'Schrift',
};
