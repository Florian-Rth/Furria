import type { FC } from 'react';
import type { KkChoiceChip } from '../../../KkChoiceChips';
import { KkChoiceChips } from '../../../KkChoiceChips';
import type { KkGarmentSide } from '../../../KkGarment/garment-silhouette';
import type { KkSx } from '../../../kk-sx';

const SIDES: readonly KkGarmentSide[] = ['front', 'back'];

const sideOf = (id: string): KkGarmentSide | undefined => SIDES.find((side) => side === id);

interface KkPrintStageSidesProps {
  label: string;
  labels: Record<KkGarmentSide, string>;
  side: KkGarmentSide;
  onChange: (side: KkGarmentSide) => void;
  sx?: KkSx;
}

export const KkPrintStageSides: FC<KkPrintStageSidesProps> = ({
  label,
  labels,
  side,
  onChange,
  sx,
}) => {
  const choices: readonly KkChoiceChip[] = SIDES.map((id) => ({ id, label: labels[id] }));
  const choose = (id: string): void => {
    const next = sideOf(id);

    if (next !== undefined) {
      onChange(next);
    }
  };

  return <KkChoiceChips label={label} choices={choices} value={side} onChange={choose} sx={sx} />;
};
