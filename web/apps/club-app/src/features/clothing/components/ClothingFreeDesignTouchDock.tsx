import { KkPlanDock } from '@furria/ui/KkPlanDock';
import type { FC } from 'react';
import { useFreeDesignActions, useFreeDesignPanels } from '../free-design-context';
import {
  DOCK_LABEL,
  LAYERS_TOOL_LABEL,
  LOGO_TOOL_LABEL,
  SHAPE_TOOL_LABEL,
  TEXT_TOOL_LABEL,
} from '../free-design-copy';

export const ClothingFreeDesignTouchDock: FC = () => {
  const panels = useFreeDesignPanels();
  const actions = useFreeDesignActions();
  const openLogo = (): void => {
    actions.openPanel('logo');
  };
  const openShape = (): void => {
    actions.openPanel('shape');
  };
  const openLayers = (): void => {
    actions.openPanel('layers');
  };

  return (
    <KkPlanDock label={DOCK_LABEL}>
      <KkPlanDock.Button
        id="text"
        label={TEXT_TOOL_LABEL}
        icon="text"
        disabled={!panels.canAddInk}
        onClick={actions.addText}
      />
      <KkPlanDock.Button
        id="logo"
        label={LOGO_TOOL_LABEL}
        icon="image"
        disabled={!panels.canAddLogo}
        pressed={panels.panel === 'logo'}
        onClick={openLogo}
      />
      <KkPlanDock.Button
        id="shape"
        label={SHAPE_TOOL_LABEL}
        icon="shapes"
        disabled={!panels.canAddShape}
        pressed={panels.panel === 'shape'}
        onClick={openShape}
      />
      <KkPlanDock.Button
        id="layers"
        label={LAYERS_TOOL_LABEL}
        icon="list"
        pressed={panels.panel === 'layers'}
        onClick={openLayers}
      />
    </KkPlanDock>
  );
};
