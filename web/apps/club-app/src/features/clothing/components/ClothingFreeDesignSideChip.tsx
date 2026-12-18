import type { KkGarmentSide } from '@furria/ui/garment-silhouette';
import { KkPlanStatusStrip } from '@furria/ui/KkPlanStatusStrip';
import type { FC } from 'react';

interface ClothingFreeDesignSideChipProps {
  side: KkGarmentSide;
  label: string;
  pressed: boolean;
  onPick: (side: KkGarmentSide) => void;
}

export const ClothingFreeDesignSideChip: FC<ClothingFreeDesignSideChipProps> = ({
  side,
  label,
  pressed,
  onPick,
}) => {
  const pick = (): void => {
    onPick(side);
  };

  return <KkPlanStatusStrip.Chip label={label} pressed={pressed} onClick={pick} />;
};
