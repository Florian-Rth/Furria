import { KkPlanStatusStrip } from '@furria/ui/KkPlanStatusStrip';
import type { FC } from 'react';
import { BACK_LABEL, FRONT_LABEL } from '../clothing-copy';
import { useFreeDesignActions, useFreeDesignPanels } from '../free-design-context';
import { REDO_LABEL, STATUS_LABEL, UNDO_LABEL } from '../free-design-copy';

export const ClothingFreeDesignTouchTop: FC = () => {
  const panels = useFreeDesignPanels();
  const actions = useFreeDesignActions();
  const openGarment = (): void => {
    actions.openPanel('garment');
  };
  const other = panels.sides.find((side) => side !== panels.side);
  const turnOver = (): void => {
    if (other !== undefined) {
      actions.pickSide(other);
    }
  };
  const sideChip =
    other === undefined ? null : (
      <KkPlanStatusStrip.Chip
        label={panels.side === 'front' ? FRONT_LABEL : BACK_LABEL}
        icon="swap"
        onClick={turnOver}
      />
    );

  return (
    <KkPlanStatusStrip label={STATUS_LABEL}>
      <KkPlanStatusStrip.Action
        id="undo"
        label={UNDO_LABEL}
        icon="undo"
        disabled={!panels.canUndo}
        onClick={actions.undo}
      />
      <KkPlanStatusStrip.Action
        id="redo"
        label={REDO_LABEL}
        icon="redo"
        disabled={!panels.canRedo}
        onClick={actions.redo}
      />
      {sideChip}
      <KkPlanStatusStrip.Chip label={panels.garmentLabel} icon="wardrobe" onClick={openGarment} />
    </KkPlanStatusStrip>
  );
};
