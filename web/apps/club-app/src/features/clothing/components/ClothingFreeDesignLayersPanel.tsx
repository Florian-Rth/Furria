import { KkText } from '@furria/ui/KkText';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { useFreeDesignPanels } from '../free-design-context';
import { NO_LAYERS_TEXT } from '../free-design-copy';
import { ClothingFreeDesignLayerRow } from './ClothingFreeDesignLayerRow';

export const ClothingFreeDesignLayersPanel: FC = () => {
  const panels = useFreeDesignPanels();
  const rows = panels.layerRows.map((row) => <ClothingFreeDesignLayerRow key={row.id} row={row} />);
  const empty =
    rows.length === 0 ? (
      <KkText variant="body2" tone="secondary">
        {NO_LAYERS_TEXT}
      </KkText>
    ) : null;

  return (
    <Stack sx={{ gap: 0.5, minWidth: 0 }}>
      {empty}
      {rows}
    </Stack>
  );
};
