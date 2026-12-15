import { KkPlanStatusStrip } from '@furria/ui/KkPlanStatusStrip';
import type { FC } from 'react';
import { BACK_LABEL, FRONT_LABEL } from '../clothing-copy';
import { useFreeDesignContext } from '../free-design-context';
import { REDO_LABEL, STATUS_LABEL, UNDO_LABEL } from '../free-design-copy';

export const ClothingFreeDesignTouchTop: FC = () => {
  const page = useFreeDesignContext();
  const openGarment = (): void => {
    page.openPanel('garment');
  };
  const other = page.sides.find((side) => side !== page.side);
  const turnOver = (): void => {
    if (other !== undefined) {
      page.pickSide(other);
    }
  };
  const sideChip =
    other === undefined ? null : (
      <KkPlanStatusStrip.Chip
        label={page.side === 'front' ? FRONT_LABEL : BACK_LABEL}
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
        disabled={!page.editor.canUndo}
        onClick={page.editor.undo}
      />
      <KkPlanStatusStrip.Action
        id="redo"
        label={REDO_LABEL}
        icon="redo"
        disabled={!page.editor.canRedo}
        onClick={page.editor.redo}
      />
      {sideChip}
      <KkPlanStatusStrip.Chip label={page.garmentLabel} icon="wardrobe" onClick={openGarment} />
    </KkPlanStatusStrip>
  );
};
