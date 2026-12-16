import { KkAlert } from '@furria/ui/KkAlert';
import type { KkPlanChoice } from '@furria/ui/KkPlanChoiceGrid';
import { KkPlanChoiceGrid } from '@furria/ui/KkPlanChoiceGrid';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { useFreeDesignActions, useFreeDesignPanels } from '../free-design-context';
import {
  ADD_SHAPE_HEADING,
  AREA_FULL_TEXT,
  NO_FOILS_TEXT,
  SHAPE_ICONS,
  SHAPE_LABELS,
} from '../free-design-copy';
import { FREE_SHAPES } from '../free-shapes';

const CHOICES: readonly KkPlanChoice[] = FREE_SHAPES.map((shape) => ({
  id: shape,
  label: SHAPE_LABELS[shape],
  icon: SHAPE_ICONS[shape],
}));

export const ClothingFreeDesignShapePanel: FC = () => {
  const panels = useFreeDesignPanels();
  const actions = useFreeDesignActions();
  const pick = (id: string): void => {
    const shape = FREE_SHAPES.find((entry) => entry === id);
    if (shape !== undefined) {
      actions.addShape(shape);
    }
  };

  const blockedText = panels.canAddLogo ? NO_FOILS_TEXT : AREA_FULL_TEXT;
  const blocked = panels.canAddShape ? null : <KkAlert severity="info">{blockedText}</KkAlert>;

  return (
    <Stack sx={{ gap: 1.25, minWidth: 0 }}>
      {blocked}
      <KkPlanChoiceGrid label={ADD_SHAPE_HEADING} choices={CHOICES} onSelect={pick} />
    </Stack>
  );
};
