import { useEffect } from 'react';
import { loadPlotFonts } from '../plot-fonts';

export const usePlotFonts = (): void => {
  useEffect(() => {
    void loadPlotFonts();
  }, []);
};
