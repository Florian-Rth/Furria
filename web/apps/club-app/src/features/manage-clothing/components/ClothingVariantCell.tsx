import { KkIconButton } from '@furria/ui/KkIconButton';
import type { FC } from 'react';
import { CELL_STATE_LABELS, cellLabelOf } from '../clothing-hub-copy';
import type { GridCellState } from '../variant-grid';

const CELL_ICONS = { absent: 'add', active: 'check', inactive: 'block' } as const;

interface ClothingVariantCellProps {
  colourName: string;
  size: string;
  state: GridCellState;
  onCycle: (colourName: string, size: string) => void;
}

export const ClothingVariantCell: FC<ClothingVariantCellProps> = ({
  colourName,
  size,
  state,
  onCycle,
}) => {
  const label = cellLabelOf(colourName, size, CELL_STATE_LABELS[state]);
  const cycle = (): void => {
    onCycle(colourName, size);
  };

  return (
    <KkIconButton
      label={label}
      icon={CELL_ICONS[state]}
      pressed={state === 'active'}
      onClick={cycle}
    />
  );
};
