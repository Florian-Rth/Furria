import type { PlotStep } from './plot-requests';

export const PLOT_STEP_NOTICES: Record<PlotStep, { done: string; undone: string }> = {
  plotStarted: { done: 'Plot begonnen.', undone: 'Plot begonnen zurückgenommen.' },
  printed: { done: 'Als bedruckt markiert.', undone: 'Bedruckt zurückgenommen.' },
};
export const PLOT_STEP_ACTIONS: Record<PlotStep, string> = {
  plotStarted: 'Plot begonnen',
  printed: 'Bedruckt',
};
export const PLOT_STEP_DONE: Record<PlotStep, string> = {
  plotStarted: 'Plot begonnen',
  printed: 'Bedruckt',
};
export const PLOT_UNDO = 'Rückgängig';
export const plotStepUndoLabelOf = (step: PlotStep): string =>
  `${PLOT_STEP_DONE[step]} zurücknehmen`;
export const PLOT_FILES_LINE = 'Plotdateien';
export const PLOT_FILES_ORDER = 'Plotdateien der Bestellung';
export const PLOT_FILES_BATCH = 'Plotdateien (ZIP)';
export const PLOT_FILES_LOADING = 'Lädt …';
export const PLOT_FILES_SAVE = 'ZIP sichern';
export const PLOT_FILES_FAILED = 'Die Plotdateien ließen sich gerade nicht laden.';
export const PRINTED_NEEDS_UNIT = 'Bedruckt geht erst, wenn das Stück da ist.';
export const PLOT_FILES_READY = 'Plotdateien geladen.';
