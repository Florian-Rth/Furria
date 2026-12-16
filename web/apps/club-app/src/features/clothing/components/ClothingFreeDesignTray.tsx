import { KkPlanStatusStrip } from '@furria/ui/KkPlanStatusStrip';
import { KkPlanTouch } from '@furria/ui/KkPlanTouch';
import type { FC } from 'react';
import { useFreeDesignActions, useFreeDesignPanels } from '../free-design-context';
import { TRAY_LABEL } from '../free-design-copy';
import { ClothingFreeDesignAreaChip } from './ClothingFreeDesignAreaChip';

export const ClothingFreeDesignTray: FC = () => {
  const panels = useFreeDesignPanels();
  const actions = useFreeDesignActions();
  if (panels.areaChoices.length < 2) {
    return null;
  }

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
    <KkPlanTouch.Tray>
      <KkPlanStatusStrip label={TRAY_LABEL}>{areas}</KkPlanStatusStrip>
    </KkPlanTouch.Tray>
  );
};
