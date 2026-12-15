import { KkPlanDock } from '@furria/ui/KkPlanDock';
import type { FC } from 'react';
import { useFreeDesignContext } from '../free-design-context';
import {
  DOCK_LABEL,
  LAYERS_TOOL_LABEL,
  LOGO_TOOL_LABEL,
  SHAPE_TOOL_LABEL,
  TEXT_TOOL_LABEL,
} from '../free-design-copy';

export const ClothingFreeDesignTouchDock: FC = () => {
  const page = useFreeDesignContext();
  const openLogo = (): void => {
    page.openPanel('logo');
  };
  const openShape = (): void => {
    page.openPanel('shape');
  };
  const openLayers = (): void => {
    page.openPanel('layers');
  };

  return (
    <KkPlanDock label={DOCK_LABEL}>
      <KkPlanDock.Button
        id="text"
        label={TEXT_TOOL_LABEL}
        icon="text"
        disabled={!page.canAddInk}
        onClick={page.addText}
      />
      <KkPlanDock.Button
        id="logo"
        label={LOGO_TOOL_LABEL}
        icon="image"
        disabled={!page.canAddLogo}
        pressed={page.panel === 'logo'}
        onClick={openLogo}
      />
      <KkPlanDock.Button
        id="shape"
        label={SHAPE_TOOL_LABEL}
        icon="shapes"
        disabled={!page.canAddShape}
        pressed={page.panel === 'shape'}
        onClick={openShape}
      />
      <KkPlanDock.Button
        id="layers"
        label={LAYERS_TOOL_LABEL}
        icon="list"
        pressed={page.panel === 'layers'}
        onClick={openLayers}
      />
    </KkPlanDock>
  );
};
