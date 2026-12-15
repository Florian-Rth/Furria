import { KkIconButton } from '@furria/ui/KkIconButton';
import { KkSelectRow } from '@furria/ui/KkSelectRow';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { useFreeDesignContext } from '../free-design-context';
import {
  DELETE_LAYER_LABEL,
  LOWER_LABEL,
  layerActionLabel,
  RAISE_LAYER_LABEL,
} from '../free-design-copy';
import type { FreeLayerRow } from '../hooks/use-clothing-free-design-page';

const ROW = { alignItems: 'center', gap: 0.5, minWidth: 0 } as const;
const GROW = { flex: 1, minWidth: 0 } as const;

interface ClothingFreeDesignLayerRowProps {
  row: FreeLayerRow;
}

export const ClothingFreeDesignLayerRow: FC<ClothingFreeDesignLayerRowProps> = ({ row }) => {
  const page = useFreeDesignContext();
  const select = (): void => {
    page.selectLayer(row.id);
    page.openPanel('layer');
  };
  const raise = (): void => {
    page.restack(row.id, 'up');
  };
  const lower = (): void => {
    page.restack(row.id, 'down');
  };
  const remove = (): void => {
    page.remove(row.id);
  };
  const raiseLabel = layerActionLabel(RAISE_LAYER_LABEL, row.name);
  const lowerLabel = layerActionLabel(LOWER_LABEL, row.name);
  const deleteLabel = layerActionLabel(DELETE_LAYER_LABEL, row.name);

  return (
    <Stack direction="row" sx={ROW}>
      <KkSelectRow
        title={row.name}
        meta={row.areaName}
        selected={row.selected}
        onClick={select}
        sx={GROW}
      />
      <KkIconButton
        label={raiseLabel}
        icon="moveUp"
        size="small"
        disabled={!row.canRaise}
        onClick={raise}
      />
      <KkIconButton
        label={lowerLabel}
        icon="moveDown"
        size="small"
        disabled={!row.canLower}
        onClick={lower}
      />
      <KkIconButton label={deleteLabel} icon="delete" size="small" onClick={remove} />
    </Stack>
  );
};
