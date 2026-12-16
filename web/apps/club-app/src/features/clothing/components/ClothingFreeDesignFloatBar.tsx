import { KkPlanActionBar } from '@furria/ui/KkPlanActionBar';
import { KkPlanTouch } from '@furria/ui/KkPlanTouch';
import type { FC } from 'react';
import {
  useFreeDesignActions,
  useFreeDesignPanels,
  useFreeDesignStage,
} from '../free-design-context';
import {
  DELETE_LAYER_LABEL,
  EDIT_LAYER_LABEL,
  LAYER_BAR_LABEL,
  LOWER_LABEL,
  RAISE_LAYER_LABEL,
} from '../free-design-copy';

export const ClothingFreeDesignFloatBar: FC = () => {
  const stage = useFreeDesignStage();
  const panels = useFreeDesignPanels();
  const actions = useFreeDesignActions();
  const { float } = stage.canvas;
  const selected = panels.selection;

  if (float === null || selected === null) {
    return null;
  }

  const edit = (): void => {
    actions.openPanel('layer');
  };
  const raise = (): void => {
    actions.restack(selected.id, 'up');
  };
  const lower = (): void => {
    actions.restack(selected.id, 'down');
  };

  return (
    <KkPlanTouch.Float x={float.x} y={float.y} placement={float.placement}>
      <KkPlanActionBar label={LAYER_BAR_LABEL}>
        <KkPlanActionBar.Button id="edit" label={EDIT_LAYER_LABEL} icon="edit" onClick={edit} />
        <KkPlanActionBar.Button
          id="raise"
          label={RAISE_LAYER_LABEL}
          icon="moveUp"
          disabled={!selected.canRaise}
          onClick={raise}
        />
        <KkPlanActionBar.Button
          id="lower"
          label={LOWER_LABEL}
          icon="moveDown"
          disabled={!selected.canLower}
          onClick={lower}
        />
        <KkPlanActionBar.Divider />
        <KkPlanActionBar.Button
          id="delete"
          label={DELETE_LAYER_LABEL}
          icon="delete"
          tone="danger"
          onClick={actions.removeSelected}
        />
      </KkPlanActionBar>
    </KkPlanTouch.Float>
  );
};
