import { KkPlanStatusStrip } from '@furria/ui/KkPlanStatusStrip';
import { KkPlanTouch } from '@furria/ui/KkPlanTouch';
import type { FC } from 'react';
import { useFreeDesignContext } from '../free-design-context';
import { TRAY_LABEL } from '../free-design-copy';
import { ClothingFreeDesignAreaChip } from './ClothingFreeDesignAreaChip';

export const ClothingFreeDesignTray: FC = () => {
  const page = useFreeDesignContext();
  if (page.areaChoices.length < 2) {
    return null;
  }

  const areas = page.areaChoices.map((choice) => (
    <ClothingFreeDesignAreaChip
      key={choice.id}
      id={choice.id}
      label={choice.label}
      pressed={choice.id === page.focusAreaId}
      onPick={page.pickArea}
    />
  ));

  return (
    <KkPlanTouch.Tray>
      <KkPlanStatusStrip label={TRAY_LABEL}>{areas}</KkPlanStatusStrip>
    </KkPlanTouch.Tray>
  );
};
