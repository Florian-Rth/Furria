import { KkBottomDrawer } from '@furria/ui/KkBottomDrawer';
import Box from '@mui/material/Box';
import type { FC } from 'react';
import { useFreeDesignActions, useFreeDesignPanels } from '../free-design-context';
import { DRAWER_CLOSE_LABEL, PANEL_LABELS } from '../free-design-copy';
import { ClothingFreeDesignPanel } from './ClothingFreeDesignPanel';

export const ClothingFreeDesignDrawer: FC = () => {
  const panels = useFreeDesignPanels();
  const actions = useFreeDesignActions();
  const panel = panels.isTouch ? panels.panel : null;
  const close = (): void => {
    actions.openPanel(null);
  };
  const content =
    panel === null ? null : (
      <Box sx={{ px: 2, pb: 2, overflowY: 'auto' }}>
        <ClothingFreeDesignPanel panel={panel} />
      </Box>
    );
  const label = panel === null ? '' : PANEL_LABELS[panel];

  return (
    <KkBottomDrawer
      open={panel !== null}
      label={label}
      closeLabel={DRAWER_CLOSE_LABEL}
      onClose={close}
    >
      {content}
    </KkBottomDrawer>
  );
};
