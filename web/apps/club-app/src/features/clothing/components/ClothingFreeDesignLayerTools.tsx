import { KkButton } from '@furria/ui/KkButton';
import { KkIcon } from '@furria/ui/KkIcon';
import { KkIconButton } from '@furria/ui/KkIconButton';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { useFreeDesignActions } from '../free-design-context';
import { DELETE_LAYER_LABEL, LOWER_LABEL, RAISE_LAYER_LABEL } from '../free-design-copy';
import type { FreeSelection } from '../hooks/use-clothing-free-design-page';

const DELETE_ICON = <KkIcon name="delete" />;
const TOOLS_ROW = { alignItems: 'center', gap: 1 } as const;
const PUSH_END = { ml: 'auto' } as const;

interface ClothingFreeDesignLayerToolsProps {
  layer: FreeSelection;
}

export const ClothingFreeDesignLayerTools: FC<ClothingFreeDesignLayerToolsProps> = ({ layer }) => {
  const actions = useFreeDesignActions();
  const raise = (): void => {
    actions.restack(layer.id, 'up');
  };
  const lower = (): void => {
    actions.restack(layer.id, 'down');
  };
  const remove = (): void => {
    actions.remove(layer.id);
    actions.openPanel(null);
  };

  return (
    <Stack direction="row" sx={TOOLS_ROW}>
      <KkIconButton
        label={RAISE_LAYER_LABEL}
        icon="moveUp"
        disabled={!layer.canRaise}
        onClick={raise}
      />
      <KkIconButton
        label={LOWER_LABEL}
        icon="moveDown"
        disabled={!layer.canLower}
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
