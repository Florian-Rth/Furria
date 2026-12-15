import type { KkPlanTool, KkPlanToolAction } from '@furria/ui/KkPlanToolRail';
import { KkPlanToolRail } from '@furria/ui/KkPlanToolRail';
import type { FC } from 'react';
import { useFreeDesignContext } from '../free-design-context';
import {
  DOCK_LABEL,
  GARMENT_TOOL_LABEL,
  LAYERS_TOOL_LABEL,
  LOGO_TOOL_LABEL,
  REDO_LABEL,
  SHAPE_TOOL_LABEL,
  TEXT_TOOL_LABEL,
  UNDO_LABEL,
} from '../free-design-copy';
import type { FreePanel } from '../hooks/use-clothing-free-design-page';

const TOOLS: readonly KkPlanTool[] = [
  { id: 'text', label: TEXT_TOOL_LABEL, icon: 'text' },
  { id: 'logo', label: LOGO_TOOL_LABEL, icon: 'image' },
  { id: 'shape', label: SHAPE_TOOL_LABEL, icon: 'shapes' },
  { id: 'layers', label: LAYERS_TOOL_LABEL, icon: 'list' },
  { id: 'garment', label: GARMENT_TOOL_LABEL, icon: 'wardrobe' },
];

const PANELS: readonly FreePanel[] = ['logo', 'shape', 'layers', 'garment'];

export const ClothingFreeDesignRail: FC = () => {
  const page = useFreeDesignContext();
  const actions: readonly KkPlanToolAction[] = [
    {
      id: 'undo',
      label: UNDO_LABEL,
      icon: 'undo',
      disabled: !page.editor.canUndo,
      onClick: page.editor.undo,
    },
    {
      id: 'redo',
      label: REDO_LABEL,
      icon: 'redo',
      disabled: !page.editor.canRedo,
      onClick: page.editor.redo,
    },
  ];
  const choose = (id: string): void => {
    if (id === 'text') {
      if (page.canAddInk) {
        page.addText();
      }
      return;
    }
    const panel = PANELS.find((entry) => entry === id);
    if (panel !== undefined) {
      page.openPanel(panel);
    }
  };
  const value = page.panel ?? 'layers';

  return (
    <KkPlanToolRail
      label={DOCK_LABEL}
      orientation="vertical"
      tools={TOOLS}
      value={value}
      onChange={choose}
      actions={actions}
    />
  );
};
