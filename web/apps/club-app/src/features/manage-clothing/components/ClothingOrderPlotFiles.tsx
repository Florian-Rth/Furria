import type { FC } from 'react';
import { PLOT_FILES_ORDER } from '../plot-copy';
import { ClothingPlotFilesButton } from './ClothingPlotFilesButton';

interface ClothingOrderPlotFilesProps {
  clothingOrderId: number;
}

export const ClothingOrderPlotFiles: FC<ClothingOrderPlotFilesProps> = ({ clothingOrderId }) => {
  const bundle = { kind: 'order', clothingOrderId } as const;

  return <ClothingPlotFilesButton bundle={bundle} label={PLOT_FILES_ORDER} />;
};
