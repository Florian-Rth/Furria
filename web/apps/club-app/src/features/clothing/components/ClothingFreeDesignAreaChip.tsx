import { KkPlanStatusStrip } from '@furria/ui/KkPlanStatusStrip';
import type { FC } from 'react';

interface ClothingFreeDesignAreaChipProps {
  id: string;
  label: string;
  pressed: boolean;
  onPick: (id: string) => void;
}

export const ClothingFreeDesignAreaChip: FC<ClothingFreeDesignAreaChipProps> = ({
  id,
  label,
  pressed,
  onPick,
}) => {
  const pick = (): void => {
    onPick(id);
  };

  return <KkPlanStatusStrip.Chip label={label} pressed={pressed} onClick={pick} />;
};
