import { KkPanelSection } from '@furria/ui/KkPanelSection';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { useFreeDesignPanels } from '../free-design-context';
import { PANEL_LABELS } from '../free-design-copy';
import { ClothingFreeDesignAlerts } from './ClothingFreeDesignAlerts';
import { ClothingFreeDesignPanel } from './ClothingFreeDesignPanel';

export const ClothingFreeDesignInspector: FC = () => {
  const panels = useFreeDesignPanels();
  const panel = panels.panel ?? (panels.selection === null ? 'layers' : 'layer');
  const bringsOwnHeading = panel === 'layer' && panels.selection?.kind === 'text';
  const content = bringsOwnHeading ? (
    <ClothingFreeDesignPanel panel={panel} />
  ) : (
    <KkPanelSection title={PANEL_LABELS[panel]}>
      <ClothingFreeDesignPanel panel={panel} />
    </KkPanelSection>
  );

  return (
    <Stack sx={{ gap: 2, p: 1.5 }}>
      <ClothingFreeDesignAlerts />
      {content}
    </Stack>
  );
};
