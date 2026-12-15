import { KkButton } from '@furria/ui/KkButton';
import { KkIcon } from '@furria/ui/KkIcon';
import { KkIconButton } from '@furria/ui/KkIconButton';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import type { FreeLayer } from '../free-design';
import { useFreeDesignContext } from '../free-design-context';
import { DELETE_LAYER_LABEL, LOWER_LABEL, RAISE_LAYER_LABEL } from '../free-design-copy';

const DELETE_ICON = <KkIcon name="delete" />;
const TOOLS_ROW = { alignItems: 'center', gap: 1 } as const;
const PUSH_END = { ml: 'auto' } as const;

interface ClothingFreeDesignLayerToolsProps {
  layer: FreeLayer;
}

export const ClothingFreeDesignLayerTools: FC<ClothingFreeDesignLayerToolsProps> = ({ layer }) => {
  const page = useFreeDesignContext();
  const row = page.layerRows.find((entry) => entry.id === layer.id);
  const raise = (): void => {
    page.restack(layer.id, 'up');
  };
  const lower = (): void => {
    page.restack(layer.id, 'down');
  };
  const remove = (): void => {
    page.remove(layer.id);
    page.openPanel(null);
  };

  return (
    <Stack direction="row" sx={TOOLS_ROW}>
      <KkIconButton
        label={RAISE_LAYER_LABEL}
        icon="moveUp"
        disabled={row?.canRaise !== true}
        onClick={raise}
      />
      <KkIconButton
        label={LOWER_LABEL}
        icon="moveDown"
        disabled={row?.canLower !== true}
        onClick={lower}
      />
      <KkButton
        variant="outlined"
        tone="danger"
        startIcon={DELETE_ICON}
        onClick={remove}
        sx={PUSH_END}
      >
        {DELETE_LAYER_LABEL}
      </KkButton>
    </Stack>
  );
};
