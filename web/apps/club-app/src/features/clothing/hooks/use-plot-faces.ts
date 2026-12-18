import { useEffect, useSyncExternalStore } from 'react';
import type { PlotFaces } from '../plot-faces';
import { loadPlotFaces, readPlotFaces, retryPlotFaces, subscribeToPlotFaces } from '../plot-faces';
import type { PlotFont } from '../print-schemas';

export interface PlotFacesLoad {
  faces: PlotFaces;
  failed: boolean;
  retry: () => void;
}

export const usePlotFaces = (fonts: readonly PlotFont[]): PlotFacesLoad => {
  const { faces, failed } = useSyncExternalStore(subscribeToPlotFaces, readPlotFaces);

  useEffect(() => {
    fonts.forEach(loadPlotFaces);
  }, [fonts]);

  return {
    faces,
    failed: fonts.some((font) => failed.has(font)),
    retry: () => {
      retryPlotFaces(fonts);
    },
  };
};
