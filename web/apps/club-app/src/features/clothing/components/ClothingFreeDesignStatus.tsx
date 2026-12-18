import { KkPlanStatusStrip } from '@furria/ui/KkPlanStatusStrip';
import type { FC } from 'react';
import { BACK_LABEL, FRONT_LABEL } from '../clothing-copy';
import { useFreeDesignActions, useFreeDesignPanels } from '../free-design-context';
import { STATUS_LABEL } from '../free-design-copy';
import { ClothingFreeDesignAreaChip } from './ClothingFreeDesignAreaChip';
import { ClothingFreeDesignSideChip } from './ClothingFreeDesignSideChip';

const SIDE_LABELS = { front: FRONT_LABEL, back: BACK_LABEL } as const;

export const ClothingFreeDesignStatus: FC = () => {
  const panels = useFreeDesignPanels();
  const actions = useFreeDesignActions();
  const sides = panels.sides.map((side) => (
    <ClothingFreeDesignSideChip
      key={side}
      side={side}
      label={SIDE_LABELS[side]}
      pressed={side === panels.side}
      onPick={actions.pickSide}
    />
  ));
  const areas = panels.areaChoices.map((choice) => (
    <ClothingFreeDesignAreaChip
      key={choice.id}
      id={choice.id}
      label={choice.label}
      pressed={choice.id === panels.focusAreaId}
      onPick={actions.pickArea}
    />
  ));

  return (
    <KkPlanStatusStrip label={STATUS_LABEL}>
      {sides}
      {areas}
    </KkPlanStatusStrip>
  );
};
