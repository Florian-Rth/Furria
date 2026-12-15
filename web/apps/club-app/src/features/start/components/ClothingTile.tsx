import { KkStartTile } from '@furria/ui/KkStartTile';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { useClothingTile } from '../hooks/use-clothing-tile';
import type { StartPanelOf } from '../start-board';

const TILE_LABEL = 'Deine Klamotten';
const HEAD_LABEL = 'DEINE KLAMOTTEN';
const TITLE_LINES = 2;

interface ClothingTileProps {
  panel: StartPanelOf<'clothing'>;
  order: number;
}

export const ClothingTile: FC<ClothingTileProps> = ({ panel, order }) => {
  const tile = useClothingTile(panel);
  const rows = tile.rows.map((row) => (
    <KkStartTile.Line
      key={row.key}
      title={row.title}
      meta={row.meta}
      lines={TITLE_LINES}
      reach={row.reach}
    />
  ));

  return (
    <KkStartTile label={TILE_LABEL} order={order} attention={tile.attention}>
      <KkStartTile.Head icon="wardrobe" label={HEAD_LABEL} reach={tile.reach} />
      <Stack sx={{ gap: 1, minWidth: 0 }}>{rows}</Stack>
    </KkStartTile>
  );
};
