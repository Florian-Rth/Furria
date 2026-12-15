import { KkPanelSection } from '@furria/ui/KkPanelSection';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { useFreeDesignContext } from '../free-design-context';
import { PANEL_LABELS } from '../free-design-copy';
import { ClothingFreeDesignAlerts } from './ClothingFreeDesignAlerts';
import { ClothingFreeDesignPanel } from './ClothingFreeDesignPanel';

export const ClothingFreeDesignInspector: FC = () => {
  const page = useFreeDesignContext();
  const panel = page.panel ?? (page.editor.selected === null ? 'layers' : 'layer');

  return (
    <Stack sx={{ gap: 2, p: 1.5 }}>
      <ClothingFreeDesignAlerts />
      <KkPanelSection title={PANEL_LABELS[panel]}>
        <ClothingFreeDesignPanel panel={panel} />
      </KkPanelSection>
    </Stack>
  );
};
