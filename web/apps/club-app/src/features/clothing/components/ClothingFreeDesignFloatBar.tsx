import { KkPlanActionBar } from '@furria/ui/KkPlanActionBar';
import { KkPlanTouch } from '@furria/ui/KkPlanTouch';
import type { FC } from 'react';
import { useFreeDesignContext } from '../free-design-context';
import {
  DELETE_LAYER_LABEL,
  EDIT_LAYER_LABEL,
  LAYER_BAR_LABEL,
  LOWER_LABEL,
  RAISE_LAYER_LABEL,
} from '../free-design-copy';

export const ClothingFreeDesignFloatBar: FC = () => {
  const page = useFreeDesignContext();
  const { float } = page.canvas;
  const selected = page.editor.selected;
  const row = page.layerRows.find((entry) => entry.selected);

  if (float === null || selected === null || row === undefined) {
    return null;
  }

  const edit = (): void => {
    page.openPanel('layer');
  };
  const raise = (): void => {
    page.restack(selected.id, 'up');
  };
  const lower = (): void => {
    page.restack(selected.id, 'down');
  };

  return (
    <KkPlanTouch.Float x={float.x} y={float.y} placement={float.placement}>
      <KkPlanActionBar label={LAYER_BAR_LABEL}>
        <KkPlanActionBar.Button id="edit" label={EDIT_LAYER_LABEL} icon="edit" onClick={edit} />
        <KkPlanActionBar.Button
          id="raise"
          label={RAISE_LAYER_LABEL}
          icon="moveUp"
          disabled={!row.canRaise}
          onClick={raise}
        />
        <KkPlanActionBar.Button
          id="lower"
          label={LOWER_LABEL}
          icon="moveDown"
          disabled={!row.canLower}
          onClick={lower}
        />
        <KkPlanActionBar.Divider />
        <KkPlanActionBar.Button
          id="delete"
          label={DELETE_LAYER_LABEL}
          icon="delete"
          tone="danger"
          onClick={page.removeSelected}
        />
      </KkPlanActionBar>
    </KkPlanTouch.Float>
  );
};
